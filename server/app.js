import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import newsRoutes from './routes/newsRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Trust Vercel / reverse-proxy X-Forwarded-For headers for rate limiting
app.set('trust proxy', 1);

function getAllowedOrigins() {
  const origins = new Set();
  if (process.env.CLIENT_URL) {
    for (const o of process.env.CLIENT_URL.split(',')) {
      const trimmed = o.trim();
      if (trimmed) origins.add(trimmed);
    }
  }
  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:5173');
  }
  return origins;
}

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin, server-to-server, and curl requests (no Origin header)
      if (!origin) return callback(null, true);
      const allowed = getAllowedOrigins();
      if (allowed.size === 0 || allowed.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(requestLogger);
app.use('/api', apiLimiter);

// Ensure MongoDB connection is established/reused on every serverless invocation
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/health', healthRoutes);
app.use('/api/news', newsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
