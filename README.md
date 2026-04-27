# StudyBuilder — Full-Stack Demo

A minimal full-stack app demonstrating frontend–backend connectivity, JWT authentication, GraphQL, and SQLite.

## Tech Stack

| Layer    | Tech                                      |
|----------|-------------------------------------------|
| Backend  | Node.js, TypeScript, Express, Apollo GraphQL, sql.js (SQLite) |
| Frontend | React, TypeScript, Vite, Apollo Client, React Router |

---

## Running the App

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Server starts at: `http://localhost:4000/graphql`

The database is created and seeded automatically on first startup.

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

App opens at: `http://localhost:5173`

---

## Seeded Login Credentials

| Field    | Value              |
|----------|--------------------|
| Email    | viewer@test.com    |
| Password | password123        |

---

## What It Does

1. Navigate to `http://localhost:5173` — redirects to `/login`
2. Log in with the seeded credentials
3. On success, redirects to `/study/1` showing the seeded study
4. Log out returns to the login page

---

## Project Structure

```
studybuilder/
├── backend/
│   ├── src/
│   │   ├── db/database.ts        # sql.js init, seed, query helpers
│   │   ├── graphql/
│   │   │   ├── typeDefs.ts       # GraphQL schema
│   │   │   └── resolvers.ts      # Query/Mutation resolvers
│   │   ├── middleware/auth.ts    # JWT sign/verify
│   │   └── index.ts              # Express + Apollo entry point
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/AuthContext.tsx   # Auth state (token)
    │   ├── components/ProtectedRoute.tsx
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   └── StudyPage.tsx
    │   ├── apolloClient.ts           # Apollo Client + auth link
    │   ├── App.tsx                   # Router setup
    │   └── main.tsx
    ├── .env
    └── package.json
```

---

## GraphQL API

### Queries
- `me` — returns the authenticated user
- `getStudy(id: ID!)` — returns a study by ID (auth required)

### Mutations
- `login(email, password)` — returns `{ token, user }`
