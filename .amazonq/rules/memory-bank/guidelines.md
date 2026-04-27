# StudyBuilder — Development Guidelines

## Code Quality Standards

### TypeScript
- Strict mode enabled on both backend and frontend (`"strict": true` in tsconfig)
- Always type function parameters and return values explicitly
- Use `interface` for object shapes (Context, AuthUser, PaginatedResult, etc.)
- Use `as const` arrays for allowlists (e.g. `SORTABLE`, `UPDATABLE`) to enable type-safe filtering
- Prefer `unknown` over `any` for catch blocks and untyped parameters: `catch (err: unknown)`
- Use `Partial<T>` and `Omit<T, K>` / `Pick<T, K>` for derived input types

### Naming Conventions
- Files: `camelCase.ts` / `camelCase.tsx` for modules; `PascalCase.tsx` for React components and pages
- Exported objects: `camelCase` (e.g. `studyRepository`, `auditService`, `studyResolvers`)
- React components: `PascalCase` (e.g. `StudyListPage`, `AppShell`, `ProtectedRoute`)
- Constants: `UPPER_SNAKE_CASE` (e.g. `DEFAULT_PAGE_SIZE`, `SESSION_KEY`, `ROUTES`)
- GraphQL operations: `PascalCase` for operation names (e.g. `Login`, `Me`, `GetStudies`)

### Formatting
- Aligned assignment operators with spaces for visual grouping in object literals:
  ```ts
  const env = {
    port:         process.env.PORT || '3001',
    jwtSecret:    process.env.JWT_SECRET as string,
    clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  };
  ```
- Aligned property values in multi-property objects is a consistent style throughout the codebase
- Single-line arrow functions for simple repository queries:
  ```ts
  const findById = (id: string): Study | undefined =>
    db.prepare('SELECT * FROM studies WHERE id = ? AND deletedAt IS NULL').get(id) as Study | undefined;
  ```

---

## Barrel Exports (index.ts)
Every layer uses barrel `index.ts` files for clean imports. This is universal across the codebase:

```ts
// hooks/index.ts
export { useQueryParams } from './useQueryParams';
export { useDebounce }    from './useDebounce';

// store/index.ts
export { AuthProvider, useAuth } from './AuthContext';

// modules/studies/pages/index.ts
export { default as StudyListPage }   from './StudyListPage';
export { default as StudyDetailPage } from './StudyDetailPage';
```

- Always add new exports to the nearest `index.ts` barrel
- Use named exports for utilities/hooks/services; default exports for React page components

---

## Backend Patterns

### Resolver → Service → Repository Chain
Every domain follows this strict layering:
1. **Resolver** — handles auth guards, input validation, audit logging, calls service
2. **Service** — orchestrates business logic, calls repository
3. **Repository** — raw SQL via `better-sqlite3` prepared statements, no ORM

```ts
// Resolver pattern
export const studyResolvers = {
  Query: {
    study(_: unknown, { id }: { id: string }, { user }: Context) {
      const u = requireAuth(user);
      auditService.log({ action: 'VIEW_STUDY_DETAIL', outcome: 'SUCCESS', actorId: u.id, ... });
      return studyService.getById(id);
    },
  },
};
```

### Auth Guards in Resolvers
- `requireAuth(user)` — throws `UNAUTHENTICATED` if no user; returns typed `AuthUser`
- `requireAdmin(user)` — throws `FORBIDDEN` if role is not ADMIN
- `requireRole(user, role)` — generic role check
- Always destructure `{ user }` from `Context` and immediately call the guard at the top of each resolver

### GraphQL Error Codes
Use the factory functions from `utils/errors.ts` — never throw raw `Error`:
```ts
notFoundError('Study')       // NOT_FOUND
unauthorizedError()          // UNAUTHENTICATED
forbiddenError('...')        // FORBIDDEN
conflictError('...')         // CONFLICT
validationError('...')       // BAD_USER_INPUT
```
Safe codes (`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT`, `CONFLICT`) pass through `formatError` as-is; all others become `INTERNAL_SERVER_ERROR` in production.

### Input Validation
Validate all mutation inputs with zod schemas via `validate()` before passing to service:
```ts
const validated = validate(StudyInputSchema, input);
const study = studyService.create(validated as StudyInput);
```

### Repository Conventions
- All queries filter `WHERE deletedAt IS NULL` — soft deletes only
- Soft delete: `UPDATE ... SET deletedAt = ?, updatedAt = ?`
- Use allowlist arrays (`SORTABLE`, `UPDATABLE`) to prevent SQL injection via dynamic field names
- Parameterized queries always — never string interpolation for user values
- `NOW()` helper: `const NOW = () => new Date().toISOString()`

### Pagination
Use `paginate()` and `buildOrderClause()` from `utils/pagination.ts`:
```ts
// Defaults: page=1, pageSize=20, max=100
paginate(rows, { page, pageSize })
// Returns: { items, total, page, pageSize, totalPages }
```

### Audit Logging
Call `auditService.log()` in every resolver for all queries and mutations:
```ts
auditService.log({
  action: 'CREATE_STUDY',
  outcome: 'SUCCESS',
  actorId: u.id,
  actorEmail: u.email,
  actorRole: u.role,
  entityType: 'Study',
  entityId: String(study.id),
  operationName: 'createStudy',
});
```
`requestId`, `ipAddress`, `userAgent`, and `route` are auto-populated from `AsyncLocalStorage` request context.

### DataLoaders
Use `loaders` from `Context` for all resolver field resolvers that fetch related entities:
```ts
Study: {
  siteCount: (study: Study, _: unknown, { loaders }: Context) =>
    loaders.sitesByStudy.load(String(study.id)).then(s => s.length),
}
```
Never call repository directly from field resolvers — always use loaders to prevent N+1.

### Context Interface
```ts
export interface Context {
  user:      AuthUser | null;
  res:       Response;
  loaders:   Loaders;
  requestId: string;
}
```

### Error Handling for UNIQUE Constraint Violations
Catch SQLite UNIQUE errors and convert to `conflictError`:
```ts
try {
  const result = service.create(input);
} catch (err: unknown) {
  const msg = err instanceof Error ? err.message : '';
  if (msg.includes('UNIQUE') || msg.includes('unique')) throw conflictError('...');
  throw err;
}
```

---

## Frontend Patterns

### Apollo Client Setup
- Single `client` instance exported from `lib/apolloClient.ts`
- Link chain: `errorLink → authLink → httpLink`
- `credentials: 'include'` on httpLink for cookie-based auth
- 401/UNAUTHENTICATED errors trigger `_onUnauthenticated` callback registered by `AuthProvider`

```ts
// Registering the logout handler (in AuthProvider)
useEffect(() => {
  registerUnauthHandler(logout);
  return () => clearUnauthHandler();
}, [logout]);
```

### Auth Context
- `useAuth()` hook — access `isLoggedIn`, `userRole`, `userEmail`, `isAdmin`, `login`, `logout`, `rehydrate`
- Auth state persisted in `sessionStorage` (keys: `SESSION_KEY`, `userRole`, `userEmail`)
- On boot, `AuthProvider` verifies the cookie is still valid via `ME_QUERY` before rendering children
- `isAdmin` is a derived boolean: `userRole === 'ADMIN'`

### Route Protection
```tsx
// Standard protected route
shell(<StudyListPage />)

// Admin-only route
adminShell(<AdminAuditPage />)
```
`ProtectedRoute` reads from `useAuth()`. `adminOnly` prop redirects non-admins to dashboard.

### Lazy Loading
All page components are lazy-loaded:
```ts
const StudyListPage = lazy(() => import('../modules/studies/pages/StudyListPage'));
```
Always wrap in `<Suspense fallback={<PageFallback />}>`.

### URL State Management
Use `useQueryParams` hook for filter/search/pagination state in URL:
```ts
const { params, setParams, clearParams } = useQueryParams<{ search: string; status: string }>();
// setParams removes key if value is undefined/null/''
setParams({ search: 'value', status: undefined }); // removes 'status' from URL
```

### Debouncing
Use `useDebounce` for search inputs before triggering GraphQL queries:
```ts
const debouncedSearch = useDebounce(searchValue, 300);
```

### Module Structure
Each feature module follows this layout:
```
modules/<domain>/
├── pages/          # Page components (default exports) + index.ts barrel
├── services/       # GQL queries/mutations (gql tags)
├── components/     # Domain-specific UI components
├── types/          # TypeScript interfaces for the domain
├── config/         # Column defs, form configs, etc.
└── index.ts        # Module barrel export
```

### MUI Component Usage
- Use MUI v9 components throughout — no custom CSS except `*.module.css` for page-level overrides
- Theme customization in `theme/theme.ts`, exported via `theme/index.ts`
- Notifications via `notistack` `useSnackbar()` hook — not MUI Snackbar directly
- Data tables via `@mui/x-data-grid` DataGrid component

### Form Handling
Use `react-hook-form` + `@hookform/resolvers/zod` + `zod` for all forms:
```ts
const schema = z.object({ name: z.string().min(1), ... });
const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
```

---

## Shared Conventions

### Environment Config
- Backend: all env vars accessed through `env` object from `config/env.ts` — never `process.env` directly in app code
- Frontend: env vars via `import.meta.env.VITE_*`

### Logging (Backend)
- Use `logger` from `logging/logger.ts` (Winston) — never `console.log` in production code
- Structured logging with object metadata: `logger.info('message', { key: value })`
- `logger.error('Failed to ...', { err, input })` for error cases

### GraphQL Schema Organization
- One `typeDefs.ts` + one `resolver.ts` per domain in `graphql/<domain>/`
- All merged in `graphql/index.ts` as arrays passed to Apollo Server
- Use `extend type Query` / `extend type Mutation` pattern in domain typeDefs

### Adding a New Domain
1. Create `backend/src/modules/<domain>/` with `*.repository.ts`, `*.service.ts`, `*.types.ts`
2. Create `backend/src/graphql/<domain>/` with `*.typeDefs.ts`, `*.resolver.ts`
3. Register in `backend/src/graphql/index.ts` (typeDefs and resolvers arrays)
4. Create `frontend/src/modules/<domain>/` with `pages/`, `services/`, `components/`, `types/`, `config/`
5. Add lazy-loaded route in `frontend/src/routes/router.tsx`
6. Add route constant to `frontend/src/constants/app.constants.ts`
