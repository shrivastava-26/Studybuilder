# StudyBuilder Frontend — Technology Stack

## Core Stack
| Technology | Version | Role |
|------------|---------|------|
| React | ^18.2.0 | UI framework |
| TypeScript | ^5.2.2 | Type safety |
| Vite | ^5.2.0 | Build tool + dev server |
| React Router DOM | ^6.22.3 | Client-side routing |

## UI Layer
| Package | Version | Role |
|---------|---------|------|
| @mui/material | ^9.0.0 | Component library |
| @mui/icons-material | ^9.0.0 | Icon set |
| @mui/x-data-grid | ^9.0.2 | Data table component |
| @emotion/react | ^11.14.0 | CSS-in-JS (MUI peer dep) |
| @emotion/styled | ^11.14.1 | Styled components (MUI peer dep) |
| recharts | ^3.8.1 | Charts and data visualization |
| notistack | ^3.0.2 | Snackbar/toast notifications |

## Data & Forms
| Package | Version | Role |
|---------|---------|------|
| @apollo/client | ^3.9.10 | GraphQL client + caching |
| graphql | ^16.8.1 | GraphQL peer dependency |
| react-hook-form | ^7.73.1 | Form state management |
| @hookform/resolvers | ^5.2.2 | Zod integration for RHF |
| zod | ^4.3.6 | Schema validation |

## Dev Dependencies
| Package | Version | Role |
|---------|---------|------|
| @vitejs/plugin-react | ^4.2.1 | Vite React plugin (Babel/Oxc) |
| eslint | ^9.0.0 | Linting |
| typescript-eslint | ^8.0.0 | TypeScript ESLint rules |
| eslint-plugin-react-hooks | ^5.0.0 | React hooks lint rules |
| eslint-plugin-react-refresh | ^0.4.6 | HMR safety lint rules |

## Development Commands
```bash
npm run dev       # Start Vite dev server with HMR
npm run build     # tsc type-check + Vite production build
npm run preview   # Preview production build locally
```

## Environment Variables
```
VITE_GRAPHQL_URL=<graphql-endpoint>   # Apollo Client HTTP link URI
```

## Build Configuration (vite.config.ts)
Manual chunk splitting for optimal caching:
- `vendor-react` — react, react-dom, react-router-dom
- `vendor-apollo` — @apollo/client, graphql
- `vendor-mui` — @mui/material, @mui/icons-material, emotion
- `vendor-datagrid` — @mui/x-data-grid
- `vendor-charts` — recharts
- `vendor-forms` — react-hook-form, @hookform/resolvers, zod

## TypeScript Configuration
- `tsconfig.json` — root references config
- `tsconfig.app.json` — app source compilation
- `tsconfig.node.json` — Vite config compilation

## Apollo Client Setup
Three-link chain: `errorLink → authLink → httpLink`
- `httpLink` — reads `VITE_GRAPHQL_URL` from env
- `authLink` — passes `credentials: 'include'` (cookie-based auth)
- `errorLink` — logs GraphQL and network errors to console
- Cache: `InMemoryCache` (default normalization)
