# HuDe

HuDe is a peer-to-peer coding tutoring platform for WeThinkCode_ students.
The application includes authentication, onboarding, coding problems and
submissions, peer-tutor contributions, a points leaderboard, and discussions.

## Architecture

- `src/app/` — Next.js App Router pages and API route handlers.
- `src/components/` — reusable React UI components.
- `src/lib/auth/` — Auth.js configuration and authorization helpers.
- `src/lib/db/` — Prisma database client and database helpers.
- `src/lib/services/` — domain services, including the future isolated grading
  service.
- `src/lib/validations/` — shared Zod validation schemas.
- `src/types/` — shared TypeScript types.
- `prisma/` — Prisma schema and future migrations.
- `public/` — static assets.
- `docs/` — approved architecture notes.

The frontend and backend are one Next.js application. Next.js Server Components,
Server Actions, and route handlers provide backend behavior; no separate
backend framework is required.

## Prerequisites

- Node.js 20.9 or newer
- npm
- PostgreSQL 14 or newer
- Python 3 and a virtual environment for the Pytest grading service

## Setup

1. Set up the Python grading environment:

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   python -m pip install -r requirements.txt
   ```

   Keep the virtual environment activated while running the app or tests so
   the grading service uses its Pytest installation.

2. Install Node.js dependencies:

   ```bash
   npm install
   ```

3. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

4. Replace the placeholder values in `.env` with your local PostgreSQL
   connection details and a generated Auth.js secret.

5. Generate the Prisma client:

   ```bash
   npm run db:generate
   ```

6. Apply database migrations:

   ```bash
   npm run db:migrate
   ```

7. Start the development server:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Development commands

- `npm run dev` — start the Next.js development server.
- `npm run build` — create a production build.
- `npm start` — serve the production build.
- `npm run lint` — run ESLint.
- `npm run typecheck` — run TypeScript without emitting files.
- `npm run db:generate` — generate the Prisma client.
- `npm run db:validate` — validate `prisma/schema.prisma`.
- `npm run db:migrate` — create and apply a development migration.
- `npm run db:migrate:deploy` — apply committed migrations in a deployment.
- `npm run db:migrate:status` — inspect migration state.
- `npm run db:reset` — reset a disposable development database.
- `npm run db:seed` — apply the idempotent development seed.
- `npm run db:bootstrap-admin` — promote the configured WeThinkCode staff or
  student email to `ADMIN`.
- `npm run db:check` — validate the schema and generate the Prisma client.
- `npm run db:studio` — open Prisma Studio.
- `npm test` — run focused validation and grading tests.
- `npm run test:db` — run database integration tests.

The database schema includes users, OTP codes, problems, submissions,
contribution logs, and forum posts/replies. API routes are under `src/app/api`.
See [Database Operations](docs/database_operations.md) for migration, seed,
health-check, test-database, and production safety workflows.

Authentication uses a six-digit OTP for WeThinkCode_ student
(`@student.wethinkcode.co.za`) and staff (`@wethinkcode.co.za`) emails. Set
`OTP_DELIVERY_URL` for production delivery and `BOOTSTRAP_ADMIN_EMAIL` for
the one-time initial administrator bootstrap (which may be a trusted student
or staff account and grants full admin access). See
[Authentication](docs/authentication.md) for the sign-in, session, role, and
security workflow.

Protected API routes use server-derived session identity, role checks, and
ownership checks. Administrator role changes are transactional, protected
against removing the last admin, and recorded in the authorization audit.
