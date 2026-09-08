# AnviFlow

Payroll and payslip management for mid-size companies. This repository currently contains the **MVP scaffold**: app shell, Prisma schema, auth/RBAC wrappers, API route stubs, and role-aware pages. Payroll runs, PDF generation, and email delivery are not implemented yet.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- PostgreSQL + Prisma 6
- Auth.js (NextAuth v5) credentials + JWT
- Tailwind CSS 4
- Vitest for unit tests

## Local setup

1. Copy environment files (already present for local preview):
   - `.env.example` is the template
   - `.env.local` enables `AUTH_DEV_BYPASS=true` so the desk UI can be reviewed without a database
2. Install dependencies: `npm install`
3. Start the app: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

### Database (required for real auth and data)

PostgreSQL 14+ must be running, then:

```bash
npx prisma migrate dev --name init
npm run db:seed
```

Seed accounts use `@test.local` emails and password `ChangeMe1!`.

Turn `AUTH_DEV_BYPASS` off before any shared or production environment.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run db:generate` | Generate Prisma client |

## What is stubbed

API routes return `501 NOT_IMPLEMENTED`. Service files exist but throw until the matching feature slice is built. PDF and email helpers are placeholders.
