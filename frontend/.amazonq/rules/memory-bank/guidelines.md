# StudyBuilder Frontend — Development Guidelines

## Code Quality Standards

### ESLint Configuration
- ESLint flat config (`eslint.config.js`) with `typescript-eslint` recommended rules
- `eslint-plugin-react-hooks` enforced — all hooks rules must pass
- `eslint-plugin-react-refresh` for HMR safety
- Target: `ecmaVersion: 2020`, browser globals

### TypeScript Conventions
- Strict TypeScript — no implicit `any`
- Use `interface` for component props and object shapes; `type` for unions/aliases
- Props interfaces named `Props` (local to file, not exported unless shared)
- Shared types live in `types.ts` within their module or `src/components/ui/types.ts`
- Use `as const` for domain enum arrays: `['Active', 'Inactive'] as const`
- Generic hooks use type parameters: `useDebounce<T>`, `useQueryParams<T extends Record<string, string>>`

---

## Naming Conventions

### Files & Components
- PascalCase for component files: `StudyListPage.tsx`, `StatusChip.tsx`
- camelCase for hooks: `useDebounce.ts`, `useQueryParams.ts`
- camelCase for services/utilities: `apolloClient.ts`, `app.constants.ts`
- Every directory has a barrel `index.ts` with named exports

### Component Naming
- Page components: `<Entity>ListPage`, `<Entity>DetailPage`
- UI primitives: descriptive noun — `StatusChip`, `EmptyState`, `KpiCard`, `RecordModal`
- Layout components: role-based — `AppShell`, `Sidebar`, `Navbar`, `Footer`, `PageLayout`

### Barrel Export Pattern
```ts
// Named re-export with alignment padding for readability
export { default as StudyListPage }   from './StudyListPage';
export { default as StudyDetailPage } from './StudyDetailPage';
```
Consistent column alignment using spaces (not tabs) for `from` keyword.

---

## Component Patterns

### Functional Components — Default Export
All components use arrow function syntax and are exported as `default`:
```tsx
const StatusChip = ({ status, size = 'small' }: Props) => {
  // ...
};
export default StatusChip;
```

### Props Interface Pattern
```tsx
interface Props {
  open: boolean;
  mode: ModalMode;
  title: string;
  onClose: () => void;
  onSave?: (values: Record<string, unknown>) => void; // optional callbacks use ?
}
```

### AppShell Layout Pattern
The `AppShell` wraps all authenticated pages. Use `PageLayout` for per-page structure inside the shell. Never add layout padding/structure outside of `AppShell` or `PageLayout`.

### Responsive Layout
- Use `useMediaQuery(theme.breakpoints.down('md'))` for mobile detection
- Sidebar: permanent drawer on desktop, temporary drawer on mobile
- Spacing: `p: { xs: 2, sm: 2.5, md: 3 }` responsive padding pattern

---

## MUI Usage Patterns

### sx Prop — Preferred Styling Method
All styling is done via the `sx` prop. No CSS modules except for error pages (`error.module.css`).

```tsx
<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
```

### Theme Tokens — Always Use Theme Values
Import layout constants and palette tokens from `../../theme/theme`:
```tsx
import { SIDEBAR_WIDTH, BRAND, NEUTRAL, NAVBAR_HEIGHT } from '../../theme/theme';
```
- `BRAND[50–950]` — primary indigo palette
- `NEUTRAL[50–900]` — slate gray palette
- Never hardcode colors that exist in the palette

### Icon Sizing Convention
```tsx
<SomeIcon sx={{ fontSize: 18 }} />   // small UI icons
<SomeIcon sx={{ fontSize: 19 }} />   // nav icons
<SomeIcon sx={{ fontSize: 22 }} />   // card/feature icons
<SomeIcon sx={{ fontSize: 28 }} />   // empty state icons
```

### MUI Component Defaults (from theme)
- `MuiTextField` defaults to `size="small"` — do not override unless needed
- `MuiButton` has `disableElevation: true` — never add elevation manually
- `MuiDataGrid` has `disableRowSelectionOnClick: true` by default
- Buttons: always `textTransform: 'none'` (set in theme, do not override)

### Grid v2 Syntax
Use MUI Grid v2 `size` prop syntax:
```tsx
<Grid size={{ xs: 12, sm: 6 }}>
```

### Dialog Pattern
```tsx
<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
  <DialogTitle>...</DialogTitle>
  <Divider />
  <DialogContent>...</DialogContent>
  <Divider />
  <DialogActions>
    <Button variant="outlined" size="small">Cancel</Button>
    <Button variant="contained" size="small">Save changes</Button>
  </DialogActions>
</Dialog>
```
Always include `<Divider />` between title/content and content/actions.

---

## Form Patterns

### react-hook-form + Controller
```tsx
const { control, handleSubmit, reset } = useForm({ defaultValues: data });

<Controller
  name={key}
  control={control}
  render={({ field }) => (
    <TextField {...field} value={String(field.value ?? '')} label={label} size="small" fullWidth />
  )}
/>
```
- Always spread `{...field}` on the input
- Coerce value with `String(field.value ?? '')` to avoid uncontrolled/controlled warnings
- Reset form on open: `useEffect(() => { if (open) reset(data); }, [open, data, reset])`
- Form submit via `id` attribute + `form` prop on submit button (avoids nesting forms)

---

## Hooks Patterns

### useDebounce
```tsx
const debouncedSearch = useDebounce(searchValue, 300); // default 300ms
```

### useQueryParams
```tsx
const { params, setParams, clearParams } = useQueryParams<{ search: string; status: string }>();
// setParams removes key if value is empty/null/undefined
setParams({ search: 'value', status: '' }); // status key is deleted
```

### useAuth
```tsx
const { isLoggedIn, userRole, isAdmin, login, logout } = useAuth();
// Must be used inside AuthProvider — throws if used outside
```

---

## Routing Patterns

### Route Definition
All authenticated routes use the `shell()` helper:
```tsx
const shell = (element: React.ReactNode) => (
  <ProtectedRoute>
    <AppShell>
      <Suspense fallback={<PageFallback />}>{element}</Suspense>
    </AppShell>
  </ProtectedRoute>
);
```

### Lazy Loading — Required for All Pages
```tsx
const StudyListPage = lazy(() => import('../modules/studies/pages/StudyListPage'));
```
Every route-level page component must be lazy-loaded.

### Route Constants
Always use `ROUTES` constants from `src/constants`, never hardcode paths:
```tsx
import { ROUTES } from '../../constants';
navigate(ROUTES.STUDIES);
```

---

## State Management Patterns

### Auth State
- Stored in `AuthContext` with `sessionStorage` persistence
- Keys: `SESSION_KEY` (`'isLoggedIn'`), `'userRole'`
- Access via `useAuth()` hook only

### Server State (Apollo)
- All data fetching via Apollo Client GraphQL queries/mutations
- Queries/mutations defined in `modules/<feature>/services/`
- Apollo link chain: `errorLink → authLink → httpLink`
- Cookie-based auth: `credentials: 'include'`

---

## UI Component Usage

### StatusChip
```tsx
<StatusChip status="Active" />           // success color
<StatusChip status="Planned" />          // warning color
<StatusChip status="Completed" />        // info color
<StatusChip status="Inactive" />         // error color
```

### EmptyState
```tsx
<EmptyState message="No studies found." />
```

### KpiCard
```tsx
<KpiCard title="Active Studies" value={42} icon={<ScienceIcon />} color={BRAND[600]} loading={false} trend="+3 this month" />
```

### RecordModal (view/edit)
```tsx
<RecordModal
  open={open}
  mode="edit"           // 'view' | 'edit'
  title="Study"
  fields={fieldDefs}    // FieldDef[]
  data={record}
  onClose={handleClose}
  onSave={handleSave}
/>
```
Edit mode respects `isAdmin` — non-admin users see read-only fields even in edit mode.

---

## Module Organization Rules

1. Each feature module is self-contained under `src/modules/<feature>/`
2. Sub-directories: `components/`, `config/`, `pages/`, `services/`, `types/`
3. Every sub-directory exposes a barrel `index.ts`
4. Page components are only imported via `React.lazy()` in `router.tsx`
5. Cross-module shared UI lives in `src/components/ui/`, not inside modules
6. Domain constants (statuses, phases, roles) live in `src/constants/app.constants.ts`
