import mongoose from 'mongoose';
// import { getCronStatus } from '../jobs/newsCron.js';
import { getCronStatus } from '../jobs/cronState.js';
import { getCollectionState } from '../services/newsCollector.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealth(req, res) {
  const dbState = READY_STATES[mongoose.connection.readyState] || 'unknown';
  const isHealthy = mongoose.connection.readyState === 1;
  const isServerless = Boolean(process.env.VERCEL);

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    data: {
      status: isHealthy ? 'ok' : 'degraded',
      environment: isServerless ? 'vercel-serverless' : 'node-server',
      uptimeSeconds: Math.floor(process.uptime()),
      database: dbState,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      cronConfigured: isServerless
        ? Boolean(process.env.CRON_SECRET?.trim())
        : getCronStatus().active,
      cron: isServerless
        ? { active: true, mode: 'vercel-cron', endpoint: '/api/news/cron' }
        : { ...getCronStatus(), mode: 'node-cron' },
      collection: getCollectionState(),
      timestamp: new Date().toISOString(),
    },
  });
}
