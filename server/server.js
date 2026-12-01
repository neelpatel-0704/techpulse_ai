import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import News from './models/News.js';
import { startNewsCron } from './jobs/newsCron.js';
import { collectNews } from './services/newsCollector.js';
import logger from './utils/logger.js';

const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      logger.info(`TechPulse AI server running on http://localhost:${PORT}`);
    });

    startNewsCron();

    const count = await News.countDocuments();
    if (count === 0) {
      logger.info('Database is empty; triggering initial RSS collection in background');
      collectNews({ trigger: 'startup' }).catch((err) => {
        logger.error('Initial background collection failed', { error: err.message });
      });
    }

    const shutdown = () => {
      logger.info('Shutting down server gracefully...');
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
}

bootstrap();
