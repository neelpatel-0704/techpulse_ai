
import { CRON_SCHEDULE } from '../config/constants.js';

let scheduledTask = null;

export function setScheduledTask(task) {
  scheduledTask = task;
}

export function getCronStatus() {
  return {
    active: Boolean(scheduledTask),
    schedule: CRON_SCHEDULE,
  };
}
