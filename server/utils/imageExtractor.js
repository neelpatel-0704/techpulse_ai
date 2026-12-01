import net from 'node:net';
import logger from './logger.js';

const TRACKING_URL_PATTERNS = [
  /doubleclick\.net/i,
  /googleadservices\.com/i,
  /googlesyndication\.com/i,
  /facebook\.com\/tr/i,
  /sb\.scorecardresearch\.com/i,
  /pixel\.(wp|facebook|twitter|quantserve)/i,
  /feeds\.feedburner\.com\/~r/i,
  /\/1x1\.(gif|png)/i,
  /spacer\.(gif|png)/i,
  /blank\.(gif|png)/i,
];

const PROMO_OR_JUNK_URL_PATTERNS = [
  /wired-coupons/i,
  /[-_/](coupon|coupons|promo[-_]?code|discount[-_]?code|deal[-_]?banner)[-_/.]/i,
  /[-_/](sponsor|sponsored|advert|ad[-_]?banner|adsense)[-_/.]/i,
  /[-_/](newsletter|subscribe[-_]?banner|signup[-_]?banner)[-_/.]/i,
  /[-_/](site[-_]?logo|brand[-_]?logo|favicon|social[-_]?icon|share[-_]?icon)[-_/.]/i,
  /\/(avatar|author[-_]?avatar|gravatar)\//i,
];

const PROMO_CONTEXT_PATTERNS = [
  /\bcoupon(s)?\b/i,
  /\bpromo\s*code(s)?\b/i,
  /\bdiscount\s*code(s)?\b/i,
  /\bsponsored\b/i,
  /\badvertisement\b/i,
  /\bnewsletter\b/i,
  /\bsubscribe\s+now\b/i,
  /\brelated\s+articles?\b/i,
  /\bsidebar\b/i,
  /\btracking\s+pixel\b/i,
  /\bsocial\s+icon\b/i,
  /\bsite\s+logo\b/i,
];

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^::1$/,
  /^fc00:/i,
  /^fe80:/i,
];

export function decodeHtmlEntities(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&#0*38;/g, '&')
    .replace(/&#x0*26;/gi, '&')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function isSafePublicHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname) return false;
    if (PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname))) {
      return false;
    }
    if (net.isIP(hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getImageRejectionReason({
  url,
  alt = '',
  caption = '',
  context = '',
  width = null,
  height = null,
}) {
  if (!url || typeof url !== 'string') return 'Empty URL';
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('data:')) return 'Data URI or empty URL';
  if (/&#0*38;|&amp;/i.test(trimmed)) return 'Un-decoded HTML entities in URL';
  if (!isSafePublicHttpUrl(trimmed)) return 'Unsafe or malformed HTTP/HTTPS URL';

  if (TRACKING_URL_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return 'Tracking pixel URL';
  }
  if (PROMO_OR_JUNK_URL_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return 'Promotional, coupon, or logo URL pattern';
  }

  const parsedWidth = width ? Number.parseInt(width, 10) : null;
  const parsedHeight = height ? Number.parseInt(height, 10) : null;
  if (
    (parsedWidth && !Number.isNaN(parsedWidth) && parsedWidth < 120) ||
    (parsedHeight && !Number.isNaN(parsedHeight) && parsedHeight < 120)
  ) {
    return `Tiny image (${parsedWidth || '?'}x${parsedHeight || '?'})`;
  }

  const combinedMeta = `${alt} ${caption} ${context}`.trim();
  if (combinedMeta && PROMO_CONTEXT_PATTERNS.some((p) => p.test(combinedMeta))) {
    return 'Promotional, ad, newsletter, or non-article context';
  }

  return null;
}

export function isValidImageUrl(rawUrl) {
  return getImageRejectionReason({ url: rawUrl }) === null;
}

export function normalizeImageUrl(rawUrl, baseUrl = null) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let candidate = decodeHtmlEntities(rawUrl);
  if (!candidate || candidate.startsWith('data:')) return null;

  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (baseUrl && candidate.startsWith('/')) {
    try {
      candidate = new URL(candidate, baseUrl).toString();
    } catch {
      return null;
    }
  }

  return candidate;
}

function extractUrlsFromMediaArray(entries, baseUrl) {
  if (!Array.isArray(entries)) return [];
  const urls = [];
  for (const entry of entries) {
    if (!entry) continue;
    const raw =
      typeof entry === 'string'
        ? entry
        : entry?.$?.url || entry?.url || entry?.$?.href || entry?.href;
    const medium = entry?.$?.medium || entry?.medium;
    const type = entry?.$?.type || entry?.type;
    if (type && !type.startsWith('image/')) continue;
    if (medium && medium !== 'image') continue;
    const normalized = normalizeImageUrl(raw, baseUrl);
    if (normalized) {
      urls.push({
        url: normalized,
        width: entry?.$?.width || entry?.width || null,
        height: entry?.$?.height || entry?.height || null,
      });
    }
  }
  return urls;
}

/**
 * Priority 1: RSS media:content, media:thumbnail, enclosure, media:group, itunes:image
 */
export function extractPriority1RssMedia(item, baseUrl = null, meta = {}) {
  if (!item || typeof item !== 'object') return null;

  const candidates = [];

  candidates.push(...extractUrlsFromMediaArray(item.mediaContent, baseUrl));
  candidates.push(...extractUrlsFromMediaArray(item.mediaThumbnail, baseUrl));

  if (item.mediaGroup) {
    candidates.push(...extractUrlsFromMediaArray(item.mediaGroup['media:content'], baseUrl));
    candidates.push(...extractUrlsFromMediaArray(item.mediaGroup['media:thumbnail'], baseUrl));
  }

  if (item.enclosure) {
    const encList = Array.isArray(item.enclosure) ? item.enclosure : [item.enclosure];
    for (const enc of encList) {
      const url = typeof enc === 'string' ? enc : enc?.url || enc?.$?.url;
      const type = enc?.type || enc?.$?.type || '';
      if (!type || type.startsWith('image/')) {
        const normalized = normalizeImageUrl(url, baseUrl);
        if (normalized) candidates.push({ url: normalized });
      }
    }
  }

  const directFields = [
    item.featuredImage,
    item.image?.url,
    typeof item.image === 'string' ? item.image : null,
    item.itunesImage?.$?.href,
    item.itunesImage?.href,
  ];
  for (const field of directFields) {
    const normalized = normalizeImageUrl(field, baseUrl);
    if (normalized) candidates.push({ url: normalized });
  }

  for (const candidate of candidates) {
    const reason = getImageRejectionReason({
      url: candidate.url,
      width: candidate.width,
      height: candidate.height,
    });
    if (!reason) {
      return candidate.url;
    }
    logger.warn('Rejected RSS media image', {
      title: meta.title?.slice(0, 70),
      source: meta.source,
      rejectedUrl: candidate.url,
      reason,
    });
  }

  return null;
}

/**
 * Priority 5: Article-body <img> tags, strictly filtered against ads/promos/sidebars/logos.
 */
export function extractArticleBodyImage(item, baseUrl = null, meta = {}) {
  if (!item || typeof item !== 'object') return null;

  const htmlFields = [
    item.contentEncoded,
    item.content,
    item.description,
    item.summary,
  ];

  for (const html of htmlFields) {
    if (!html || typeof html !== 'string') continue;
    const imgTagRegex = /<img\b[^>]*>/gi;
    let tagMatch;

    while ((tagMatch = imgTagRegex.exec(html)) !== null) {
      const tag = tagMatch[0];
      const idx = tagMatch.index;
      const surroundingContext = html.slice(Math.max(0, idx - 160), idx + tag.length + 160);

      const alt = tag.match(/\balt=["']([^"']*)["']/i)?.[1] || '';
      const cls = tag.match(/\bclass=["']([^"']*)["']/i)?.[1] || '';
      const idAttr = tag.match(/\bid=["']([^"']*)["']/i)?.[1] || '';
      const width = tag.match(/\bwidth=["']?(\d+)["']?/i)?.[1] || null;
      const height = tag.match(/\bheight=["']?(\d+)["']?/i)?.[1] || null;

      const attrPatterns = [
        /\bsrc=["']([^"']+)["']/i,
        /\bdata-src=["']([^"']+)["']/i,
        /\bdata-lazy-src=["']([^"']+)["']/i,
        /\bdata-original=["']([^"']+)["']/i,
      ];

      let rawSrc = null;
      for (const pattern of attrPatterns) {
        const m = tag.match(pattern);
        if (m?.[1]) {
          rawSrc = m[1];
          break;
        }
      }

      if (!rawSrc) {
        const srcsetMatch = tag.match(/\bsrcset=["']([^"']+)["']/i);
        if (srcsetMatch?.[1]) {
          rawSrc = srcsetMatch[1].split(',')[0]?.trim().split(/\s+/)[0] || null;
        }
      }

      const normalized = normalizeImageUrl(rawSrc, baseUrl);
      if (!normalized) continue;

      const reason = getImageRejectionReason({
        url: normalized,
        alt,
        caption: `${cls} ${idAttr}`,
        context: surroundingContext,
        width,
        height,
      });

      if (!reason) {
        return normalized;
      }

      logger.warn('Rejected article body image', {
        title: meta.title?.slice(0, 70),
        source: meta.source,
        rejectedUrl: normalized,
        reason,
      });
    }
  }

  return null;
}

function extractMetaContent(html, attrName, attrValue) {
  const regex1 = new RegExp(
    `<meta[^>]+${attrName}=["']${attrValue}["'][^>]+content=["']([^"']+)["'][^>]*>`,
    'i'
  );
  const regex2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  return html.match(regex1)?.[1] || html.match(regex2)?.[1] || null;
}

function extractJsonLdImage(html, baseUrl) {
  const scriptRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const items = Array.isArray(parsed)
        ? parsed
        : parsed['@graph'] && Array.isArray(parsed['@graph'])
          ? parsed['@graph']
          : [parsed];

      for (const node of items) {
        if (!node || typeof node !== 'object') continue;
        const imgField = node.image || node.thumbnailUrl;
        if (!imgField) continue;

        const rawList =
          typeof imgField === 'string'
            ? [imgField]
            : Array.isArray(imgField)
              ? imgField.map((e) => (typeof e === 'string' ? e : e?.url))
              : [imgField.url];

        for (const raw of rawList) {
          const normalized = normalizeImageUrl(raw, baseUrl);
          if (normalized && !getImageRejectionReason({ url: normalized })) {
            return normalized;
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return null;
}

/**
 * Priorities 2, 3, 4: Fetch article <head> and extract og:image, twitter:image, JSON-LD image
 */
export async function fetchPageMetadataImage(articleUrl, meta = {}, { timeoutMs = 5000 } = {}) {
  if (!isSafePublicHttpUrl(articleUrl)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(articleUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'TechPulseAI/1.0 (+https://techpulse.ai; Metadata Reader)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });

    if (!response.ok) return null;
    if (response.url && !isSafePublicHttpUrl(response.url)) return null;

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return null;
    }

    const reader = response.body?.getReader();
    if (!reader) return null;

    let html = '';
    const decoder = new TextDecoder();
    while (html.length < 130000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (html.includes('</head>')) break;
    }
    reader.cancel().catch(() => {});

    const baseUrl = response.url || articleUrl;

    // Priority 2: Open Graph
    const ogCandidates = [
      extractMetaContent(html, 'property', 'og:image:secure_url'),
      extractMetaContent(html, 'property', 'og:image'),
    ];
    for (const raw of ogCandidates) {
      const normalized = normalizeImageUrl(raw, baseUrl);
      if (!normalized) continue;
      const reason = getImageRejectionReason({ url: normalized });
      if (!reason) {
        return { imageUrl: normalized, imageSource: 'og' };
      }
      logger.warn('Rejected og:image', {
        title: meta.title?.slice(0, 70),
        source: meta.source,
        rejectedUrl: normalized,
        reason,
      });
    }

    // Priority 3: Twitter Card
    const twitterCandidates = [
      extractMetaContent(html, 'name', 'twitter:image:src'),
      extractMetaContent(html, 'name', 'twitter:image'),
      extractMetaContent(html, 'property', 'twitter:image'),
    ];
    for (const raw of twitterCandidates) {
      const normalized = normalizeImageUrl(raw, baseUrl);
      if (!normalized) continue;
      const reason = getImageRejectionReason({ url: normalized });
      if (!reason) {
        return { imageUrl: normalized, imageSource: 'twitter' };
      }
      logger.warn('Rejected twitter:image', {
        title: meta.title?.slice(0, 70),
        source: meta.source,
        rejectedUrl: normalized,
        reason,
      });
    }

    // Priority 4: JSON-LD
    const jsonLdImg = extractJsonLdImage(html, baseUrl);
    if (jsonLdImg) {
      return { imageUrl: jsonLdImg, imageSource: 'jsonld' };
    }

    return null;
  } catch (error) {
    logger.warn('Metadata image fetch failed', {
      title: meta.title?.slice(0, 70),
      source: meta.source,
      error: error.name === 'AbortError' ? 'Timeout' : error.message,
    });
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Full 5-tier prioritized image resolution for an article
 */
export async function resolveArticleImage({ item = null, articleUrl, title, source }) {
  const meta = { title, source };

  // Priority 1: RSS media fields (media:content, media:thumbnail, enclosure)
  if (item) {
    const rssMediaUrl = extractPriority1RssMedia(item, articleUrl, meta);
    if (rssMediaUrl) {
      logger.info('Image selected', {
        title: title?.slice(0, 70),
        source,
        method: 'rss',
        imageUrl: rssMediaUrl,
      });
      return { imageUrl: rssMediaUrl, imageSource: 'rss' };
    }
  }

  // Priorities 2, 3, 4: og:image -> twitter:image -> JSON-LD
  const pageMeta = await fetchPageMetadataImage(articleUrl, meta);
  if (pageMeta?.imageUrl) {
    logger.info('Image selected', {
      title: title?.slice(0, 70),
      source,
      method: pageMeta.imageSource,
      imageUrl: pageMeta.imageUrl,
    });
    return pageMeta;
  }

  // Priority 5: Filtered article-body <img>
  if (item) {
    const bodyImg = extractArticleBodyImage(item, articleUrl, meta);
    if (bodyImg) {
      logger.info('Image selected', {
        title: title?.slice(0, 70),
        source,
        method: 'body',
        imageUrl: bodyImg,
      });
      return { imageUrl: bodyImg, imageSource: 'body' };
    }
  }

  logger.warn('No trustworthy article image found; using neutral source fallback', {
    title: title?.slice(0, 70),
    source,
  });
  return { imageUrl: null, imageSource: null };
}
