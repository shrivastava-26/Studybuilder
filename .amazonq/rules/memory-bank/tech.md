# StudyBuilder — Technology Stack

## Languages & Runtimes
- TypeScript 5.x (both backend and frontend)
- Node.js (backend runtime)
- Target: ES2020 (backend), ESNext (frontend via Vite)

## Backend Stack
| Concern            | Library / Tool                        |
|--------------------|---------------------------------------|
| HTTP server        | Express 4                             |
| GraphQL server     | Apollo Server 4 (`@apollo/server`)    |
| Database           | better-sqlite3 (SQLite, WAL mode)     |
| Auth               | jsonwebtoken + bcryptjs               |
| Cookie parsing     | cookie-parser                         |
| CORS               | cors                                  |
| Validation         | zod 3                                 |
| Logging            | winston + winston-daily-rotate-file + morgan |
| Batching           | dataloader                            |
| Dev server         | ts-node-dev                           |
| Build              | tsc (CommonJS output to `dist/`)      |

## Frontend Stack
| Concern            | Library / Tool                        |
|--------------------|---------------------------------------|
| Framework          | React 18                              |
| Build tool         | Vite 5 + @vitejs/plugin-react         |
| UI components      | MUI v9 (@mui/material, @mui/icons-material) |
| Data grid          | @mui/x-data-grid v9                   |
| GraphQL client     | Apollo Client 3                       |
| Routing            | React Router v6 (createBrowserRouter) |
| Forms              | react-hook-form + @hookform/resolvers |
| Validation         | zod 4                                 |
| Charts             | recharts + chart.js + react-chartjs-2 |
| Maps               | d3, d3-geo, topojson-client, world-atlas |
| Notifications      | notistack                             |
| Styling            | @emotion/react + @emotion/styled      |
| Linting            | eslint 9 + typescript-eslint + eslint-plugin-react-hooks |

## Environment Variables

### Backend (`backend/.env`)
```
PORT=3001 (or 4000)
JWT_SECRET=<secret>
CLIENT_ORIGIN=http://localhost:5173
DB_PATH=./data/studybuilder.db
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

## Development Commands

### Backend
```bash
cd backend
npm install
npm run dev        # ts-node-dev with hot reload on :4000
npm run build      # tsc → dist/ (copies migrations)
npm start          # run compiled dist/index.js
npm run fresh      # kill port + delete DB + dev (full reset)
npm run db:reset   # delete DB file only
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Vite dev server on :5173
npm run build      # tsc + vite build (chunked output)
npm run preview    # preview production build
```

## Database
- SQLite via better-sqlite3, WAL journal mode, foreign keys enforced
- DB file: `backend/data/studybuilder.db`
- Migrations: sequential SQL files in `backend/src/db/migrations/` (001_, 002_, 003_)
- Seed: runs automatically on first startup via `db/seed.ts`

## Build Output Chunks (Frontend)
Vite splits vendor code into named chunks:
- `vendor-react` — react, react-dom, react-router-dom
- `vendor-apollo` — @apollo/client, graphql
- `vendor-mui` — MUI core + icons + emotion
- `vendor-datagrid` — @mui/x-data-grid
- `vendor-charts` — recharts
- `vendor-forms` — react-hook-form, @hookform/resolvers, zod
