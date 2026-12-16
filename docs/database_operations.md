# Database Operations

HuDe uses PostgreSQL with Prisma 7. Database commands are defined in
`package.json` and load configuration from `prisma.config.ts`.

## Local setup

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Replace `DATABASE_URL` with a PostgreSQL connection URL.

3. Install dependencies and prepare the database:

   ```bash
   npm install
   npm run db:check
   npm run db:migrate
   npm run db:seed
   ```

`db:check` validates the Prisma schema and generates the Prisma Client.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run db:check` | Validate the schema and generate the client |
| `npm run db:validate` | Validate `prisma/schema.prisma` |
| `npm run db:generate` | Generate the Prisma Client |
| `npm run db:migrate` | Create and apply a development migration |
| `npm run db:migrate:deploy` | Apply committed migrations in a deployment |
| `npm run db:migrate:status` | Show migration state |
| `npm run db:reset` | Delete and rebuild a disposable development database |
| `npm run db:seed` | Apply the idempotent development seed |
| `npm run db:bootstrap-admin` | Promote a configured WeThinkCode staff or student email to ADMIN |
| `npm run db:studio` | Open Prisma Studio |
| `npm run test:db` | Run database integration tests |

## Creating a migration

Create a migration only after changing `prisma/schema.prisma`:

```bash
npm run db:migrate -- --name descriptive_change_name
```

Review the generated SQL before committing it. Never edit an already-applied
migration.

## Deploying migrations

Use a database backup and a production-like staging database before production:

```bash
npm run db:check
npm run db:migrate:status
npm run db:migrate:deploy
```

`db:migrate:deploy` applies committed migrations without creating new ones.
Deploy migrations separately from application code whenever possible.

## Resetting and seeding

`db:reset` is destructive and should only be used with a disposable development
database. It drops database contents, reapplies migrations, and runs the
configured seed.

To seed an existing development database:

```bash
npm run db:seed
```

The seed uses stable identifiers and upserts, so it can be run repeatedly.

## Bootstrapping the first administrator

Set `BOOTSTRAP_ADMIN_EMAIL` to the trusted WeThinkCode staff or student email
that should receive administrator access, then run:

```bash
npm run db:bootstrap-admin
```

This is a one-time operator workflow. It grants full administrator access,
including when the selected address is a student email. Do not expose it
through the public application or allow users to select the `ADMIN` role
during sign-in.

## Database health check

The application exposes:

```text
GET /api/health/database
```

It returns `200` with `{ "status": "ok" }` when PostgreSQL responds. It returns
`503` with a generic error when the database is unavailable and logs the server-
side failure for operational diagnostics.

## Database integration tests

Set `DATABASE_URL_TEST` to a dedicated disposable test database. Apply migrations
to that database, then run the test suite:

```bash
DATABASE_URL="$DATABASE_URL_TEST" npm run db:migrate:deploy
npm run test:db
```

The integration test suite is skipped when `DATABASE_URL_TEST` is not set.
Never point the test database at development or production.

## Safety rules

- Keep database credentials in `.env` or deployment secrets.
- Never commit `.env` or real credentials.
- Back up production before applying migrations.
- Test destructive or data-changing migrations on a production-like database.
- Never run `db:reset` against production.
- Use a separate database for development, test, and production.
- Do not expose database URLs or Prisma error details through API responses.
