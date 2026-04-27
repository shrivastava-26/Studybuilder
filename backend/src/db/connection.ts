import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const dbPath = env.dbPath;
const dbDir  = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');   // WAL is safer and faster than DELETE
db.pragma('foreign_keys = ON');    // enforce FK constraints

logger.info(`Database: ${dbPath}`);

export default db;
