import { ALLOWED_CATEGORIES } from '../config/constants.js';
import { RSS_SOURCES } from '../config/sources.js';

const ALLOWED_SOURCE_IDS = new Set(RSS_SOURCES.map((s) => s.id));

export function validateNewsQuery(req, res, next) {
  const { page = '1', limit = '10', category, source, search } = req.query;

  const parsedPage = Number.parseInt(page, 10);
  const parsedLimit = Number.parseInt(limit, 10);

  if (Number.isNaN(parsedPage) || parsedPage < 1) {
    return res.status(400).json({
      success: false,
      error: 'Invalid "page" query parameter. Must be a positive integer.',
    });
  }

  if (Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
    return res.status(400).json({
      success: false,
      error: 'Invalid "limit" query parameter. Must be between 1 and 50.',
    });
  }

  if (category && category !== 'All' && !ALLOWED_CATEGORIES.includes(category)) {
    return res.status(400).json({
      success: false,
      error: `Invalid category "${category}". Allowed: ${ALLOWED_CATEGORIES.join(', ')}`,
    });
  }

  if (source && source !== 'all' && !ALLOWED_SOURCE_IDS.has(source)) {
    return res.status(400).json({
      success: false,
      error: `Invalid source "${source}". Allowed: ${[...ALLOWED_SOURCE_IDS].join(', ')}`,
    });
  }

  req.validatedQuery = {
    page: parsedPage,
    limit: parsedLimit,
    category: category && category !== 'All' ? category : null,
    source: source && source !== 'all' ? source : null,
    search: typeof search === 'string' ? search.trim().slice(0, 120) : '',
  };

  next();
}
