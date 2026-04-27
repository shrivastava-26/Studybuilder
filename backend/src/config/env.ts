import 'dotenv/config';
import path from 'path';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'studybuilder.db');

export const env = {
  port:         process.env.PORT || '3001',
  jwtSecret:    process.env.JWT_SECRET as string,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath:       process.env.DB_PATH || DEFAULT_DB_PATH,
  nodeEnv:      process.env.NODE_ENV || 'development',
};
