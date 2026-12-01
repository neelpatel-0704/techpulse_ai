const HTML_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&ndash;': '-',
  '&mdash;': '—',
  '&hellip;': '...',
  '&rsquo;': "'",
  '&lsquo;': "'",
  '&rdquo;': '"',
  '&ldquo;': '"',
};

export function stripHtml(input) {
  if (!input || typeof input !== 'string') return '';

  let text = input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  text = text.replace(/&[a-zA-Z0-9#]+;/g, (entity) => {
    if (HTML_ENTITIES[entity]) return HTML_ENTITIES[entity];
    const numMatch = entity.match(/^&#(\d+);$/);
    if (numMatch) return String.fromCharCode(Number(numMatch[1]));
    const hexMatch = entity.match(/^&#x([0-9a-fA-F]+);$/);
    if (hexMatch) return String.fromCharCode(parseInt(hexMatch[1], 16));
    return ' ';
  });

  return text.replace(/\s+/g, ' ').trim();
}

export function truncateWords(text, maxWords = 60) {
  if (!text) return '';
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}...`;
}

export function extractFirstImageFromHtml(html) {
  if (!html || typeof html !== 'string') return null;
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (!imgMatch) return null;
  const url = imgMatch[1].trim();
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return null;
}
