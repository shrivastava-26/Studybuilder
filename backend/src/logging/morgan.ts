import morgan from 'morgan';
import { httpLogger } from './logger';

const stream = { write: (msg: string) => httpLogger.http(msg.trim()) };

export const morganMiddleware = morgan(
  process.env.NODE_ENV === 'production' ? 'combined' : 'dev',
  { stream },
);
