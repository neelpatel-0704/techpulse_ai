import { Router } from 'express';
import {
  getCategories,
  getNewsById,
  getNewsList,
  getSources,
  getStats,
  refreshNews,
  repairNewsImages,
  runScheduledCron,
} from '../controllers/newsController.js';
import { validateNewsQuery } from '../middleware/validateQuery.js';
import { refreshLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', validateNewsQuery, getNewsList);
router.get('/categories', getCategories);
router.get('/sources', getSources);
router.get('/stats', getStats);
router.get('/cron', runScheduledCron);
router.post('/cron', runScheduledCron);
router.post('/refresh', refreshLimiter, refreshNews);
router.post('/repair-images', refreshLimiter, repairNewsImages);
router.get('/:id', getNewsById);

export default router;
