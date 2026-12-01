import News from '../models/News.js';
import { fetchAllSources } from './rssService.js';
import { summarizeArticle } from './aiService.js';
import { normalizeUrl } from '../utils/urlNormalizer.js';
import {
  isValidImageUrl,
  normalizeImageUrl,
  resolveArticleImage,
} from '../utils/imageExtractor.js';
import { AI_CONCURRENCY_DELAY_MS, SUMMARY_STATUS } from '../config/constants.js';
import logger from '../utils/logger.js';

let isCollecting = false;
let lastCollectionReport = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getCollectionState() {
  return {
    isCollecting,
    lastCollectionReport,
  };
}

export async function collectNews({ trigger = 'manual' } = {}) {
  if (isCollecting) {
    logger.warn('Collection already in progress, skipping overlapping run', { trigger });
    return {
      skipped: true,
      reason: 'Collection already in progress',
      lastCollectionReport,
    };
  }

  isCollecting = true;
  const startedAt = new Date();

  const stats = {
    trigger,
    startedAt: startedAt.toISOString(),
    finishedAt: null,
    durationMs: 0,
    sourcesProcessed: 0,
    sourcesFailed: 0,
    articlesFetched: 0,
    duplicatesSkipped: 0,
    imagesRepaired: 0,
    summarizedWithAi: 0,
    summarizedFallback: 0,
    failedArticles: 0,
    newlyInserted: 0,
  };

  try {
    logger.info('Starting news collection', { trigger });

    const sourceResults = await fetchAllSources();
    const candidateArticles = [];
    const seenInBatch = new Set();

    for (const result of sourceResults) {
      if (result.ok) {
        stats.sourcesProcessed += 1;
      } else {
        stats.sourcesFailed += 1;
      }

      for (const article of result.articles) {
        stats.articlesFetched += 1;
        const normalizedUrl = normalizeUrl(article.originalUrl);
        if (!normalizedUrl || seenInBatch.has(normalizedUrl)) {
          stats.duplicatesSkipped += 1;
          continue;
        }
        seenInBatch.add(normalizedUrl);
        candidateArticles.push({ ...article, normalizedUrl });
      }
    }

    if (candidateArticles.length > 0) {
      const normalizedUrls = candidateArticles.map((a) => a.normalizedUrl);
      const existingDocs = await News.find({ normalizedUrl: { $in: normalizedUrls } })
        .select('_id normalizedUrl imageUrl')
        .lean();
      const existingMap = new Map(existingDocs.map((doc) => [doc.normalizedUrl, doc]));

      const newArticles = [];
      for (const article of candidateArticles) {
        const existing = existingMap.get(article.normalizedUrl);
        if (existing) {
          stats.duplicatesSkipped += 1;

          // Safely repair missing or invalid/promotional image on existing article
          if (!isValidImageUrl(existing.imageUrl)) {
            const resolved = await resolveArticleImage({
              item: article.rawItem,
              articleUrl: article.originalUrl,
              title: article.title,
              source: article.source,
            });
            if (resolved.imageUrl) {
              await News.updateOne(
                { _id: existing._id },
                {
                  $set: {
                    imageUrl: resolved.imageUrl,
                    imageSource: resolved.imageSource,
                  },
                }
              );
              stats.imagesRepaired += 1;
            }
          }
        } else {
          newArticles.push(article);
        }
      }

      for (const article of newArticles) {
        try {
          const { rawItem, ...articleFields } = article;
          const resolvedImage = await resolveArticleImage({
            item: rawItem,
            articleUrl: article.originalUrl,
            title: article.title,
            source: article.source,
          });

          const aiResult = await summarizeArticle({
            title: article.title,
            originalContent: article.originalContent,
          });

          if (aiResult.summaryStatus === SUMMARY_STATUS.COMPLETED) {
            stats.summarizedWithAi += 1;
          } else {
            stats.summarizedFallback += 1;
          }

          await News.create({
            ...articleFields,
            imageUrl: resolvedImage.imageUrl,
            imageSource: resolvedImage.imageSource,
            summary: aiResult.summary,
            category: aiResult.category,
            summaryStatus: aiResult.summaryStatus,
            fetchedAt: new Date(),
          });

          stats.newlyInserted += 1;
          if (aiResult.summaryStatus === SUMMARY_STATUS.COMPLETED) {
            await sleep(AI_CONCURRENCY_DELAY_MS);
          }
        } catch (error) {
          if (error?.code === 11000) {
            stats.duplicatesSkipped += 1;
          } else {
            stats.failedArticles += 1;
            logger.error('Failed to store article', {
              title: article.title,
              error: error.message,
            });
          }
        }
      }
    }

    const finishedAt = new Date();
    stats.finishedAt = finishedAt.toISOString();
    stats.durationMs = finishedAt.getTime() - startedAt.getTime();
    lastCollectionReport = stats;

    logger.info('News collection completed', stats);
    return { skipped: false, stats };
  } catch (error) {
    logger.error('Unexpected error during news collection', { error: error.message });
    throw error;
  } finally {
    isCollecting = false;
  }
}

export async function repairExistingImages() {
  const report = {
    checked: 0,
    preservedValid: 0,
    repaired: 0,
    clearedInvalid: 0,
  };

  const allDocs = await News.find({})
    .select('_id title source originalUrl normalizedUrl imageUrl imageSource')
    .lean();

  // Count shared image URLs across unrelated articles to flag suspicious duplicates
  const imageUrlCounts = new Map();
  for (const doc of allDocs) {
    if (doc.imageUrl) {
      imageUrlCounts.set(doc.imageUrl, (imageUrlCounts.get(doc.imageUrl) || 0) + 1);
    }
  }

  // Fetch current RSS feeds once to match raw RSS items by normalizedUrl
  const rssItemMap = new Map();
  try {
    const sourceResults = await fetchAllSources();
    for (const res of sourceResults) {
      for (const item of res.articles) {
        rssItemMap.set(normalizeUrl(item.originalUrl), item.rawItem);
      }
    }
  } catch (error) {
    logger.warn('RSS fetch during image repair failed, continuing with metadata fallback', {
      error: error.message,
    });
  }

  for (const doc of allDocs) {
    const isSharedImage = Boolean(doc.imageUrl) && (imageUrlCounts.get(doc.imageUrl) || 0) > 1;
    const isCurrentlyValid = isValidImageUrl(doc.imageUrl);

    if (isCurrentlyValid && !isSharedImage) {
      report.preservedValid += 1;
      continue;
    }

    report.checked += 1;

    // Decode HTML entities first if only entity encoding was wrong
    if (!isCurrentlyValid && doc.imageUrl) {
      const decoded = normalizeImageUrl(doc.imageUrl, doc.originalUrl);
      if (decoded && isValidImageUrl(decoded) && (imageUrlCounts.get(doc.imageUrl) || 0) <= 1) {
        await News.updateOne(
          { _id: doc._id },
          { $set: { imageUrl: decoded, imageSource: doc.imageSource || 'rss' } }
        );
        report.repaired += 1;
        logger.info('Repaired encoded image URL', {
          title: doc.title?.slice(0, 70),
          source: doc.source,
        });
        continue;
      }
    }

    // Re-resolve using full 5-tier prioritized extractor
    const rawItem = rssItemMap.get(doc.normalizedUrl) || null;
    const resolved = await resolveArticleImage({
      item: rawItem,
      articleUrl: doc.originalUrl,
      title: doc.title,
      source: doc.source,
    });

    if (resolved.imageUrl) {
      await News.updateOne(
        { _id: doc._id },
        { $set: { imageUrl: resolved.imageUrl, imageSource: resolved.imageSource } }
      );
      if (resolved.imageUrl !== doc.imageUrl) {
        report.repaired += 1;
      } else {
        report.preservedValid += 1;
      }
    } else if (doc.imageUrl) {
      // Remove invalid/promotional image URL so frontend displays neutral source fallback
      await News.updateOne(
        { _id: doc._id },
        { $set: { imageUrl: null, imageSource: null } }
      );
      report.clearedInvalid += 1;
      logger.info('Cleared invalid or promotional image URL', {
        title: doc.title?.slice(0, 70),
        source: doc.source,
        previousUrl: doc.imageUrl,
      });
    }
  }

  logger.info('Existing image repair completed', report);
  return report;
}
