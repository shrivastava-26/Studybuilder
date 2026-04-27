import { db } from '../db';
import { logger } from '../utils/logger';

const INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export const startScheduler = (): void => {
  const run = () => {
    try {
      const now = new Date().toISOString().slice(0, 10);
      const { changes } = db.prepare(
        "UPDATE studies SET status = 'Completed' WHERE status = 'Active' AND endDate < ? "
      ).run(now);
      if (changes > 0) logger.info(`Scheduler: auto-completed ${changes} study/studies`);
    } catch (err: unknown) {
      logger.error('Scheduler: autoCompleteExpired failed', { err });
    }
  };

  run();
  setInterval(run, INTERVAL_MS);
};
