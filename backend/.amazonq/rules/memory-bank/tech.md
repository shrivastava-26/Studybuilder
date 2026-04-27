# StudyBuilder Backend — Technology Stack

## Runtime & Language
- Node.js (ES2020 target)
- TypeScript 5.4 — strict mode, commonjs modules, esModuleInterop

## Framework & API
- Express 4.18 — HTTP server, middleware pipeline
- Apollo Server 4.10 (@apollo/server) — GraphQL engine with expressMiddleware
- GraphQL 16.8 — schema-first with SDL typeDefs + resolver objects

## Database
- SQLite via better-sqlite3 12.9 — synchronous, file-based DB
- Database file: `data/studybuilder.db`
- Migrations: sequential SQL files in `src/db/migrations/` (001_, 002_…)
- Schema: `audit_logs`, `users`, `studies`, `sites`, `examiners`
- Indexes on all foreign keys and common filter columns

## Authentication & Security
- jsonwebtoken 9.0 — JWT signing/verification
- bcryptjs 2.4 — password hashing
- cookie-parser 1.4 — HTTP-only cookie transport for JWT
- cors 2.8 — configurable CORS policy

## Logging
- winston 3.13 — structured JSON logging
- winston-daily-rotate-file 5.0 — rotating log files (30-day retention, 20 MB max)
- morgan 1.10 — HTTP access logging piped to Winston
- Three log streams: `app-*.log` (info+), `error-*.log` (error), `http-*.log` (http)
- Sensitive key redaction: password, token, authorization, secret, cookie, jwt

## Data Loading
- dataloader 2.2 — per-request DataLoader instances for batched SQL queries
- Loaders: study, sitesByStudy, site, examinersBySite, examinersByStudy

## Validation
- zod 3.23 — runtime schema validation
- dotenv 16.4 — environment variable loading

## Build & Dev Tools
- ts-node-dev 2.0 — dev server with hot reload (`--respawn`)
- TypeScript compiler (tsc) — production build to `dist/`
- kill-port — utility to free port 4000

## Development Commands
| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload on port 4000 |
| `npm run build` | Compile TypeScript + copy SQL migrations to dist/ |
| `npm start` | Run compiled production build |
| `npm run fresh` | Kill port 4000, delete DB, restart dev server |
| `npm run db:reset` | Delete the SQLite database file |
| `npm run kill-port` | Kill process on port 4000 |

## Environment Variables
| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | HTTP server port |
| `JWT_SECRET` | required | JWT signing secret |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `DB_PATH` | `data/studybuilder.db` | SQLite file path |
| `NODE_ENV` | `development` | Affects log format and level |

## TypeScript Configuration
- `strict: true` — all strict checks enabled
- `target: ES2020`, `module: commonjs`
- `resolveJsonModule: true`, `skipLibCheck: true`
- Source: `src/`, Output: `dist/`
