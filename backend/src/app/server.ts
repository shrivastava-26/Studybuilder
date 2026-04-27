import { env } from '../config';
import { initDb } from '../db';
import { createApp } from './app';
import { startScheduler } from './scheduler';
import { logger } from '../utils/logger';

export const startServer = async () => {
  initDb();
  startScheduler();
  const app = await createApp();
  const server = app.listen(env.port, () =>
    logger.info(`Server running at http://localhost:${env.port}/graphql`)
  );
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${env.port} is already in use. Run: npx kill-port ${env.port}`);
      process.exit(1);
    }
    throw err;
  });
};
