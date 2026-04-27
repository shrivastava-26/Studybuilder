# StudyBuilder Backend — Project Structure

## Directory Layout

```
backend/
├── src/
│   ├── app/                    # Express + Apollo server wiring
│   │   ├── app.ts              # Express app factory (middleware, routes)
│   │   ├── apollo.ts           # Apollo Server factory
│   │   └── server.ts           # HTTP server bootstrap
│   ├── audit/                  # Audit logging domain
│   │   ├── audit.repository.ts # DB writes for audit records
│   │   ├── audit.service.ts    # Enriches entries from AsyncLocalStorage context
│   │   ├── audit.types.ts      # CreateAuditInput type
│   │   └── index.ts            # Re-exports auditService
│   ├── config/                 # App-wide configuration
│   │   ├── env.ts              # Typed env vars (dotenv)
│   │   ├── cors.ts             # CORS policy object
│   │   ├── db.ts               # DB path config
│   │   └── index.ts            # Barrel re-export
│   ├── constants/              # Shared constants
│   │   ├── roles.ts            # ADMIN / USER role strings
│   │   └── index.ts
│   ├── db/                     # Database layer
│   │   ├── migrations/         # SQL migration files (001_, 002_…)
│   │   ├── connection.ts       # better-sqlite3 connection singleton
│   │   ├── index.ts            # Re-exports db instance
│   │   ├── migrate.ts          # Migration runner
│   │   └── seed.ts             # Dev seed data
│   ├── graphql/                # GraphQL schema + resolvers
│   │   ├── admin/              # Admin audit query
│   │   ├── auth/               # Login, me, requireAuth/requireAdmin guards
│   │   ├── dashboard/          # Aggregated stats query
│   │   ├── examiner/           # Examiner CRUD
│   │   ├── search/             # Cross-entity search
│   │   ├── site/               # Site CRUD
│   │   ├── study/              # Study CRUD
│   │   ├── plugins/            # Apollo plugins (logging)
│   │   └── index.ts            # Merges all typeDefs + resolvers; exports Context
│   ├── loaders/                # DataLoader factories (N+1 prevention)
│   │   └── index.ts            # createLoaders() → Loaders type
│   ├── logging/                # Structured logging infrastructure
│   │   ├── logger.ts           # Winston logger instance
│   │   ├── morgan.ts           # Morgan HTTP middleware → Winston
│   │   ├── requestContext.ts   # AsyncLocalStorage request context
│   │   ├── requestId.ts        # Request ID middleware
│   │   ├── transports.ts       # Winston transports (daily rotate)
│   │   └── index.ts            # Barrel re-export
│   ├── middleware/             # Express middleware
│   │   ├── auth.ts             # JWT authenticate + getUserFromToken
│   │   └── logging.ts          # Structured request logger middleware
│   ├── modules/                # Business domain modules
│   │   ├── dashboard/          # dashboard.service.ts
│   │   ├── examiners/          # repository + service + types
│   │   ├── search/             # search.service.ts
│   │   ├── sites/              # repository + service + types
│   │   ├── study/              # repository + service + types
│   │   └── user/               # user.types.ts
│   ├── utils/                  # Shared utilities
│   │   ├── errors.ts           # GraphQL error factories
│   │   ├── hash.ts             # bcrypt + JWT sign helpers
│   │   ├── logger.ts           # Thin re-export of logging/logger
│   │   ├── pagination.ts       # SortInput type + helpers
│   │   └── validate.ts         # Zod validation helpers
│   └── index.ts                # Entry point — runs migrate, seed, starts server
├── data/
│   └── studybuilder.db         # SQLite database file
├── logs/                       # Winston daily-rotate log files
├── .env / .env.example
├── package.json
└── tsconfig.json
```

## Core Components and Relationships

```
HTTP Request
    │
    ▼
Express Middleware Stack
  requestIdMiddleware → seeds AsyncLocalStorage (requestId, ip, userAgent)
  morganMiddleware    → HTTP access logs via Winston
  requestLogger       → structured request logging
  cookieParser        → parses JWT cookie
    │
    ▼
/graphql route
  authenticate (JWT guard, skipped for Login mutation)
    │
    ▼
Apollo Server (expressMiddleware)
  Context built per-request: { user, res, loaders, requestId }
    │
    ▼
Resolvers (graphql/*/resolver.ts)
  requireAuth / requireAdmin guards
  auditService.log(...)
    │
    ├──▶ Service (modules/*/service.ts)   — business logic, notFoundError throws
    │         │
    │         ▼
    │    Repository (modules/*/repository.ts) — raw SQL via better-sqlite3
    │         │
    │         ▼
    │    db (db/index.ts)                 — singleton Database instance
    │
    └──▶ DataLoaders (loaders/index.ts)   — batched DB queries for nested fields
```

## Architectural Patterns

- **Layered architecture**: resolver → service → repository → db
- **Domain modules**: each entity (study, site, examiner) owns its repository, service, and types
- **GraphQL-first API**: all client communication goes through a single `/graphql` endpoint
- **Singleton DB**: one `better-sqlite3` Database instance shared across all repositories
- **AsyncLocalStorage context**: request metadata (id, ip, actor) propagated without prop-drilling
- **DataLoader per request**: loaders created fresh per request to avoid cross-request cache pollution
- **Audit-everywhere**: every resolver logs an audit entry before delegating to the service
