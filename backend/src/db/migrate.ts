import fs   from 'fs';
import path from 'path';
import db   from './connection';

// Resolve migrations dir relative to project root so it works in both
// ts-node-dev (src/) and compiled prod (dist/) environments.
const MIGRATIONS_DIR = fs.existsSync(path.resolve(process.cwd(), 'src', 'db', 'migrations'))
  ? path.resolve(process.cwd(), 'src', 'db', 'migrations')
  : path.resolve(process.cwd(), 'dist', 'db', 'migrations');

const ensureMigrationsTable = () =>
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version   TEXT PRIMARY KEY,
      appliedAt TEXT NOT NULL
    )
  `);

const appliedVersions = (): Set<string> => {
  const rows = db.prepare('SELECT version FROM schema_migrations').all() as { version: string }[];
  return new Set(rows.map(r => r.version));
};

export const migrate = (): void => {
  ensureMigrationsTable();
  const applied = appliedVersions();

  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter(f => f.endsWith('.sql'))
    .sort();                          // lexicographic order: 001, 002, …

  for (const file of files) {
    const safe    = path.basename(file);          // strip any directory components
    const version = safe.replace('.sql', '');
    if (!/^[\w-]+$/.test(version)) continue;      // only allow safe version strings
    if (applied.has(version)) continue;

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, safe), 'utf8');
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (version, appliedAt) VALUES (?, ?)')
      .run(version, new Date().toISOString());
  }
};
