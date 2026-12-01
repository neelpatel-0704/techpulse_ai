import crypto from 'node:crypto';
import mongoose from 'mongoose';
import News from '../models/News.js';
import { ALLOWED_CATEGORIES, SUMMARY_STATUS } from '../config/constants.js';
import { RSS_SOURCES } from '../config/sources.js';
import { collectNews, getCollectionState, repairExistingImages } from '../services/newsCollector.js';

function isAuthorizedCron(req) {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) return { ok: false, status: 503, error: 'CRON_SECRET is not configured' };

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return { ok: false, status: 401, error: 'Unauthorized' };

  const a = Buffer.from(token);
  const b = Buffer.from(expectedSecret);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Unauthorized' };
  }
  return { ok: true };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getNewsList(req, res, next) {
  try {
    const { page, limit, category, source, search } = req.validatedQuery;

    const filter = {};
    if (category) {
      filter.category = category;
    }
    if (source) {
      filter.sourceId = source;
    }
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: pattern }, { summary: pattern }, { source: pattern }];
    }

    const skip = (page - 1) * limit;

    const [articles, total] = await Promise.all([
      News.find(filter)
        .select('-originalContent')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      News.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: articles,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getNewsById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid article ID format',
      });
    }

    const article = await News.findById(id).lean();
    if (!article) {
      return res.status(404).json({
        success: false,
        error: 'Article not found',
      });
    }

    res.json({
      success: true,
      data: article,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(req, res, next) {
  try {
    const counts = await News.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    const categories = ALLOWED_CATEGORIES.map((name) => ({
      name,
      count: countMap[name] || 0,
    }));

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSources(req, res, next) {
  try {
    const counts = await News.aggregate([
      { $group: { _id: '$sourceId', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    const sources = RSS_SOURCES.map((source) => ({
      id: source.id,
      name: source.name,
      websiteUrl: source.websiteUrl,
      accentColor: source.accentColor,
      description: source.description,
      articleCount: countMap[source.id] || 0,
    }));

    res.json({
      success: true,
      data: sources,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStats(req, res, next) {
  try {
    const [totalArticles, aiSummarizedCount, categoryCounts, sourceCounts, latestArticle] =
      await Promise.all([
        News.countDocuments(),
        News.countDocuments({ summaryStatus: SUMMARY_STATUS.COMPLETED }),
        News.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
        News.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }]),
        News.findOne().sort({ publishedAt: -1 }).select('publishedAt fetchedAt').lean(),
      ]);

    const { isCollecting, lastCollectionReport } = getCollectionState();

    res.json({
      success: true,
      data: {
        totalArticles,
        aiSummarizedCount,
        byCategory: categoryCounts.map((c) => ({ category: c._id, count: c.count })),
        bySource: sourceCounts.map((s) => ({ source: s._id, count: s.count })),
        latestPublishedAt: latestArticle?.publishedAt || null,
        lastFetchedAt: latestArticle?.fetchedAt || null,
        isCollecting,
        lastCollectionReport,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function refreshNews(req, res, next) {
  try {
    const result = await collectNews({ trigger: 'manual' });

    if (result.skipped) {
      return res.status(409).json({
        success: false,
        error: result.reason,
        data: result.lastCollectionReport,
      });
    }

    res.json({
      success: true,
      message: `Feed refreshed: ${result.stats.newlyInserted} new articles added.`,
      data: result.stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function repairNewsImages(req, res, next) {
  try {
    const report = await repairExistingImages();
    res.json({
      success: true,
      message: `Image repair complete: ${report.checked} checked.`,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function runScheduledCron(req, res, next) {
  try {
    const auth = isAuthorizedCron(req);
    if (!auth.ok) {
      return res.status(auth.status).json({
        success: false,
        error: auth.error,
      });
    }

    const result = await collectNews({ trigger: 'cron' });
    if (result.skipped) {
      return res.status(409).json({
        success: false,
        error: result.reason,
        data: result.lastCollectionReport,
      });
    }

    res.json({
      success: true,
      message: `Cron collection complete: ${result.stats.newlyInserted} new articles added.`,
      data: result.stats,
    });
  } catch (error) {
    next(error);
  }
}
