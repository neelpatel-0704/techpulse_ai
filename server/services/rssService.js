import Parser from 'rss-parser';
import { RSS_SOURCES } from '../config/sources.js';
import { MAX_ARTICLES_PER_SOURCE } from '../config/constants.js';
import { stripHtml } from '../utils/textCleaner.js';
import logger from '../utils/logger.js';

const parser = new Parser({
  timeout: 12000,
  headers: {
    'User-Agent': 'TechPulseAI/1.0 (+https://techpulse.ai; RSS Aggregator)',
    Accept: 'application/rss+xml, application/xml, application/atom+xml, text/xml;q=0.9, */*;q=0.8',
  },
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail', { keepArray: true }],
      ['media:group', 'mediaGroup'],
      ['itunes:image', 'itunesImage'],
      ['content:encoded', 'contentEncoded'],
      ['dc:creator', 'dcCreator'],
      ['description', 'description'],
    ],
  },
});

function parsePublishedDate(item) {
  const raw = item.isoDate || item.pubDate || item.published;
  if (!raw) return new Date();
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function extractAuthor(item) {
  const raw = item.creator || item.dcCreator || item.author;
  if (!raw) return 'Staff Reporter';
  if (typeof raw === 'string') return stripHtml(raw) || 'Staff Reporter';
  return 'Staff Reporter';
}

function isPromoCouponSpam(source, title, url) {
  if (source.id !== 'wired') return false;
  return /\b(coupon|coupons|promo\s*code|discount\s*code)\b/i.test(title) ||
    /-(coupon|coupons|promo-code|discount-code)\/?$/i.test(url);
}

export async function fetchSourceArticles(source) {
  try {
    const feed = await parser.parseURL(source.feedUrl);
    const items = Array.isArray(feed?.items) ? feed.items : [];

    const articles = [];
    for (const item of items) {
      if (articles.length >= MAX_ARTICLES_PER_SOURCE) break;

      const title = stripHtml(item.title || '');
      const originalUrl = (item.link || item.guid || '').trim();

      if (!title || !originalUrl || !originalUrl.startsWith('http')) {
        continue;
      }

      if (isPromoCouponSpam(source, title, originalUrl)) {
        logger.info('Skipping promotional coupon listing from RSS feed', {
          source: source.name,
          title: title.slice(0, 70),
        });
        continue;
      }

      const rawContent =
        item.contentEncoded || item.content || item.contentSnippet || item.description || item.summary || '';
      const cleanContent = stripHtml(rawContent).slice(0, 4000);

      articles.push({
        title,
        originalUrl,
        source: source.name,
        sourceId: source.id,
        author: extractAuthor(item),
        originalContent: cleanContent,
        publishedAt: parsePublishedDate(item),
        rawItem: item,
      });
    }

    logger.info('Fetched RSS source', {
      source: source.name,
      count: articles.length,
    });

    return { source: source.name, ok: true, articles };
  } catch (error) {
    logger.error('Failed to fetch RSS source', {
      source: source.name,
      feedUrl: source.feedUrl,
      error: error.message,
    });
    return { source: source.name, ok: false, articles: [], error: error.message };
  }
}

export async function fetchAllSources() {
  const results = await Promise.allSettled(RSS_SOURCES.map((source) => fetchSourceArticles(source)));

  return results.map((res, idx) => {
    if (res.status === 'fulfilled') {
      return res.value;
    }
    return {
      source: RSS_SOURCES[idx].name,
      ok: false,
      articles: [],
      error: res.reason?.message || 'Unknown RSS error',
    };
  });
}
