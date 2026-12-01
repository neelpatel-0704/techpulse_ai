import { GoogleGenAI, Type } from '@google/genai';
import {
  ALLOWED_CATEGORIES,
  AI_SUMMARY_WORD_TARGET,
  SUMMARY_STATUS,
} from '../config/constants.js';
import { truncateWords } from '../utils/textCleaner.js';
import logger from '../utils/logger.js';

let cachedClient = null;
let cachedKey = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedKey = apiKey;
  }
  return cachedClient;
}

function inferCategoryFallback(title, content) {
  const text = `${title} ${content}`.toLowerCase();

  if (
    /\b(ai|artificial intelligence|llm|gpt|gemini|claude|openai|anthropic|machine learning|neural|deepmind|model|copilot|chatbot|diffusion)\b/.test(
      text
    )
  ) {
    return 'AI';
  }
  if (
    /\b(startup|seed|series [a-f]|venture|vc|funding|raised|valuation|founder|acquisition|ipo|yc|y combinator)\b/.test(
      text
    )
  ) {
    return 'Startups';
  }
  if (
    /\b(iphone|android|pixel|macbook|laptop|smartphone|wearable|watch|earbuds|headphone|camera|gpu|chip|hardware|review|hands-on|tablet|console)\b/.test(
      text
    )
  ) {
    return 'Gadgets';
  }
  return 'Technology';
}

function buildFallbackResult(title, content) {
  const baseText = content && content.length > 40 ? content : title;
  const summary = truncateWords(baseText, AI_SUMMARY_WORD_TARGET);
  const category = inferCategoryFallback(title, content);

  return {
    summary: summary || title,
    category,
    summaryStatus: SUMMARY_STATUS.FALLBACK,
  };
}

function validateAiPayload(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;

  const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
  const category = typeof parsed.category === 'string' ? parsed.category.trim() : '';

  if (!summary || summary.length < 20) return null;
  if (!ALLOWED_CATEGORIES.includes(category)) return null;

  return {
    summary,
    category,
    summaryStatus: SUMMARY_STATUS.COMPLETED,
  };
}

export async function summarizeArticle({ title, originalContent }) {
  const client = getGeminiClient();
  if (!client) {
    logger.warn('GEMINI_API_KEY not configured; using safe excerpt fallback');
    return buildFallbackResult(title, originalContent);
  }

  const prompt = [
    'You are an editorial technology journalist writing concise news briefs.',
    'Summarize the following technology news article in approximately 60 words.',
    'Rules:',
    '1. Preserve key facts, numbers, company names, and context.',
    '2. Never introduce facts not present in the source text.',
    '3. Use clear, engaging, neutral English without clickbait.',
    `4. Assign exactly one category from: ${ALLOWED_CATEGORIES.join(', ')}.`,
    '5. Return valid JSON only with keys "summary" and "category".',
    '',
    `Title: ${title}`,
    `Content: ${originalContent || title}`,
  ].join('\n');

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'Approximately 60-word factual summary of the article.',
            },
            category: {
              type: Type.STRING,
              enum: ALLOWED_CATEGORIES,
              description: 'Best matching technology category.',
            },
          },
          required: ['summary', 'category'],
        },
      },
    });

    const rawText = response?.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsed = JSON.parse(rawText);
    const validated = validateAiPayload(parsed);

    if (!validated) {
      throw new Error(`Invalid AI JSON payload: ${rawText.slice(0, 200)}`);
    }

    return validated;
  } catch (error) {
    logger.error('Gemini summarization failed; using fallback', {
      title: title.slice(0, 80),
      error: error.message,
    });
    return buildFallbackResult(title, originalContent);
  }
}
