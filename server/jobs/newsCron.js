// import cron from 'node-cron';
// import { CRON_SCHEDULE } from '../config/constants.js';
// import { collectNews } from '../services/newsCollector.js';
// import logger from '../utils/logger.js';

// let scheduledTask = null;

// export function startNewsCron() {
//   if (scheduledTask) return scheduledTask;

//   scheduledTask = cron.schedule(CRON_SCHEDULE, async () => {
//     logger.info('Scheduled news collection triggered');
//     try {
//       await collectNews({ trigger: 'cron' });
//     } catch (error) {
//       logger.error('Scheduled news collection failed', { error: error.message });
//     }
//   });

//   logger.info('News collection cron job scheduled', { schedule: CRON_SCHEDULE });
//   return scheduledTask;
// }

// export function getCronStatus() {
//   return {
//     active: Boolean(scheduledTask),
//     schedule: CRON_SCHEDULE,
//   };
// }


import cron from 'node-cron';
import { CRON_SCHEDULE } from '../config/constants.js';
import { collectNews } from '../services/newsCollector.js';
import logger from '../utils/logger.js';
import { setScheduledTask, getCronStatus } from './cronState.js';

let scheduledTask = null;

export function startNewsCron() {
  if (scheduledTask) return scheduledTask;

  scheduledTask = cron.schedule(CRON_SCHEDULE, async () => {
    logger.info('Scheduled news collection triggered');

    try {
      await collectNews({ trigger: 'cron' });
    } catch (error) {
      logger.error('Scheduled news collection failed', {
        error: error.message,
      });
    }
  });

  setScheduledTask(scheduledTask);

  logger.info('News collection cron job scheduled', {
    schedule: CRON_SCHEDULE,
  });

  return scheduledTask;
}

export { getCronStatus };
