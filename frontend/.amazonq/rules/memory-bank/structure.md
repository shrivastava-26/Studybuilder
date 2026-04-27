# StudyBuilder Frontend — Project Structure

## Directory Layout

```
src/
├── App.tsx                  # Root component — provider composition
├── main.tsx                 # Entry point
├── components/
│   ├── layout/              # App shell components
│   │   ├── AppShell.tsx     # Root layout: sidebar + navbar + content + footer
│   │   ├── Navbar.tsx       # Top navigation bar
│   │   ├── Sidebar.tsx      # Collapsible nav drawer (permanent/temporary)
│   │   ├── Footer.tsx       # Bottom footer bar
│   │   ├── PageLayout.tsx   # Per-page layout wrapper
│   │   └── index.ts         # Barrel export
│   ├── ui/                  # Reusable UI primitives
│   │   ├── AppBreadcrumbs.tsx
│   │   ├── DetailSkeleton.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   ├── FilterDrawer.tsx
│   │   ├── KpiCard.tsx
│   │   ├── PageFallback.tsx
│   │   ├── RecordModal.tsx
│   │   ├── RowActionsCell.tsx
│   │   ├── StatusChip.tsx
│   │   ├── types.ts         # Shared UI types (FieldDef, ModalMode)
│   │   └── index.ts         # Barrel export
│   └── shared/              # Cross-module shared components
├── constants/
│   ├── app.constants.ts     # ROUTES, SESSION_KEY, domain enums
│   └── index.ts
├── graphql/
│   ├── fragments/index.ts   # Shared GraphQL fragments
│   └── types.ts             # Generated/shared GQL types
├── hooks/
│   ├── useDebounce.ts       # Debounce hook
│   ├── useQueryParams.ts    # URL query param management
│   └── index.ts
├── lib/
│   ├── apolloClient.ts      # Apollo Client setup (httpLink + authLink + errorLink)
│   └── index.ts
├── modules/                 # Feature modules (vertical slices)
│   ├── auth/                # Login, auth services, types
│   ├── dashboard/           # KPI dashboard, charts
│   ├── examiners/           # Examiner list/detail, config, services, types
│   ├── search/              # Global search page and services
│   ├── sites/               # Site list/detail, config, services, types
│   ├── studies/             # Study list/detail, config, services, types
│   └── study/               # Single-study context (sub-module)
├── pages/
│   └── error/               # ErrorPage, NotFoundPage
├── routes/
│   ├── router.tsx           # createBrowserRouter config
│   ├── ProtectedRoute.tsx   # Auth guard wrapper
│   └── index.ts
├── store/
│   ├── AuthContext.tsx      # Auth state (isLoggedIn, userRole, login/logout)
│   └── index.ts
└── theme/
    ├── theme.ts             # MUI theme + BRAND/NEUTRAL palettes + layout constants
    └── index.ts
```

## Module Structure (Feature Slice Pattern)
Each feature module under `src/modules/` follows this internal layout:
```
modules/<feature>/
├── components/   # Feature-specific components
├── config/       # Column defs, field configs, form schemas
├── pages/        # Route-level page components
├── services/     # GraphQL queries/mutations
└── types/        # TypeScript interfaces and types
```

## Architectural Patterns

### Provider Composition (App.tsx)
```
ApolloProvider → ThemeProvider → SnackbarProvider → AuthProvider → RouterProvider
```

### Route Protection
All non-login routes are wrapped with `ProtectedRoute` + `AppShell` + `Suspense` via the `shell()` helper in `router.tsx`.

### Lazy Loading
All page components use `React.lazy()` with `<Suspense fallback={<PageFallback />}>` for code-split bundles.

### Layout Architecture
`AppShell` manages the full-viewport layout:
- Sidebar (collapsible permanent drawer on desktop, temporary drawer on mobile)
- Right column: Navbar → scrollable main content → Footer

### State Management
- Auth state: React Context (`AuthContext`) with `sessionStorage` persistence
- Server state: Apollo Client with `InMemoryCache`
- Form state: `react-hook-form` + `zod` validation
- URL state: `useQueryParams` custom hook

### Layout Constants (from theme.ts)
| Constant | Value |
|----------|-------|
| `NAVBAR_HEIGHT` | 64px |
| `SIDEBAR_WIDTH` | 220px |
| `SIDEBAR_COLLAPSED_W` | 56px |
| `FOOTER_HEIGHT` | 44px |
