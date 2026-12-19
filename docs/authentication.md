# Authentication

HuDe uses Auth.js with a JWT session and a credentials provider for six-digit
email OTPs.

## Sign-in flow

1. The user enters a WeThinkCode_ student (`@student.wethinkcode.co.za`) or
   staff (`@wethinkcode.co.za`) email.
2. `POST /api/auth/otp/request` validates the domain and applies database-backed
   per-email and per-IP request limits.
3. The application creates a new hashed OTP, expires prior unused OTPs, and
   sends the code through `OTP_DELIVERY_URL`.
4. The user enters the six-digit code in `/sign-in`.
5. Auth.js calls the credentials provider, which atomically claims the OTP.
6. A valid OTP creates or updates the user and creates a JWT session.

The sign-in page shows the OTP only in non-production environments when no
delivery URL is configured.

## Security behavior

- OTPs are stored as SHA-256 hashes.
- OTPs expire after ten minutes.
- An OTP is consumed after a successful verification.
- Failed verification increments the attempt count.
- A code is rejected after five attempts.
- Concurrent verification requests use a conditional database update so only
  one request can claim a valid OTP.
- OTP request limits are stored in PostgreSQL and apply per email and IP.
- Authentication and authorization use server-derived session identity.
- JWT role values are refreshed from the database on session callbacks.
- JWT session versions are compared with the database value. A stale or
  missing version invalidates the session.

## Role assignment

New users receive the `STUDENT` role. Users cannot select a tutor or admin role
during sign-in or onboarding.

The first administrator is created through the operator-only command. It
accepts either a staff or student email, and grants the selected account full
administrator access:

```bash
BOOTSTRAP_ADMIN_EMAIL="admin@wethinkcode.co.za" npm run db:bootstrap-admin
```

Existing administrators can change other users' roles through:

```text
PATCH /api/admin/users/[id]/role
```

The route prevents changing your own role and prevents removing the last admin.
Role changes increment `sessionVersion`, which invalidates existing JWT
sessions for that user.

## Business-rule boundaries

First-pass awards and leaderboard calculations are owned by domain services.
API routes parse input and map domain errors to HTTP responses. Contribution
logs are recorded in HuDe, but approval is external: tutors send official log
sheets directly to supervisors, and only IDC may approve them.

## Protected pages

Server components use `requireSessionUser()` for page-level authentication.
API route handlers retain their own authentication and authorization checks;
page guards are not a replacement for route-level authorization.

The current protected pages are:

- `/onboarding`
- `/dashboard`
