# StudyBuilder — Project Structure

## Directory Layout

```
studybuilder/
├── backend/                        # Node.js/Express/Apollo GraphQL API
│   └── src/
│       ├── app/                    # Server bootstrap (apollo.ts, app.ts, server.ts)
│       ├── audit/                  # Audit logging (repository, service, types)
│       ├── config/                 # env, cors, db config — exported via index.ts
│       ├── constants/              # Shared constants and role definitions
│       ├── db/                     # better-sqlite3 connection, migrations, seed
│       │   └── migrations/         # SQL migration files (001_, 002_, 003_)
│       ├── graphql/                # Schema + resolvers, one folder per domain
│       │   ├── auth/               # login/logout/me
│       │   ├── study/              # study CRUD
│       │   ├── site/               # site CRUD
│       │   ├── examiner/           # examiner CRUD
│       │   ├── assignments/        # examiner-site-study assignments
│       │   ├── dashboard/          # aggregated KPI queries
│       │   ├── search/             # cross-entity search
│       │   ├── admin/              # admin audit log queries
│       │   └── plugins/            # Apollo server plugins (logging)
│       ├── loaders/                # DataLoader instances for N+1 prevention
│       ├── logging/                # Winston logger, Morgan, request context/ID
│       ├── middleware/             # auth.ts (JWT), logging.ts
│       ├── modules/                # Business logic per domain
│       │   ├── study/              # study.repository.ts, study.service.ts, study.types.ts
│       │   ├── sites/              # site.repository.ts, site.service.ts, site.types.ts
│       │   ├── examiners/          # examiner.repository.ts, examiner.service.ts
│       │   ├── assignments/        # assignment.repository.ts
│       │   ├── dashboard/          # dashboard.service.ts
│       │   ├── search/             # search.service.ts
│       │   └── user/               # user.types.ts
│       └── utils/                  # errors, hash, pagination, validate helpers
└── frontend/                       # React/Vite/MUI SPA
    └── src/
        ├── components/
        │   ├── layout/             # AppShell, Navbar, Sidebar, Footer, PageLayout
        │   └── ui/                 # Shared UI: StatusChip, EmptyState, RecordModal, etc.
        ├── constants/              # App-wide constants (routes, session keys)
        ├── graphql/                # Shared GQL fragments and generated types
        ├── hooks/                  # useDebounce, useQueryParams (+ barrel index.ts)
        ├── lib/                    # Apollo Client setup (apolloClient.ts)
        ├── modules/                # Feature modules, each with pages/services/types/components
        │   ├── auth/               # LoginPage, auth service, types
        │   ├── dashboard/          # DashboardPage, KPI components
        │   ├── studies/            # StudyListPage, StudyDetailPage
        │   ├── study/              # Single-study detail sub-module
        │   ├── sites/              # SiteListPage, SiteDetailPage
        │   ├── examiners/          # ExaminerListPage, ExaminerDetailPage
        │   ├── search/             # SearchPage
        │   └── admin/              # AdminAuditPage
        ├── pages/error/            # ErrorPage, NotFoundPage
        ├── routes/                 # router.tsx (createBrowserRouter), ProtectedRoute
        ├── store/                  # AuthContext.tsx (auth state + sessionStorage)
        └── theme/                  # MUI theme configuration
```

## Architectural Patterns

### Backend
- **Layered architecture**: `graphql resolver → service → repository → db`
- Each domain has its own `typeDefs.ts` + `resolver.ts` in `graphql/`, and `*.repository.ts` + `*.service.ts` in `modules/`
- All domain typeDefs/resolvers are merged in `graphql/index.ts` and passed to Apollo
- `Context` interface (in `graphql/index.ts`) carries `user`, `res`, `loaders`, `requestId` into every resolver
- Soft deletes: records set `deletedAt` instead of being removed; all queries filter `WHERE deletedAt IS NULL`
- Repositories use parameterized `better-sqlite3` prepared statements directly — no ORM
- DataLoaders (`loaders/`) batch and cache per-request to prevent N+1 queries
- Migrations run sequentially from `db/migrations/` on startup

### Frontend
- **Feature module pattern**: each domain lives in `modules/<domain>/` with `pages/`, `services/`, `components/`, `types/`, `config/`
- All pages are lazy-loaded via `React.lazy` + `Suspense` with `PageFallback`
- Route protection via `ProtectedRoute` wrapper; admin routes use `adminOnly` prop
- Auth state lives in `AuthContext` (React Context + sessionStorage); Apollo Client is separate
- Apollo Client uses an error link to intercept 401s and trigger logout via a registered handler
- Barrel `index.ts` files at every layer for clean imports
