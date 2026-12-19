# HuDe Current Application Development State

Last updated: 2026-12-19

## Current Summary

HuDe is a Next.js application for WeThinkCode_ students. The repository has
completed its application foundation, core backend feature implementation,
and feature-facing student pages. Sign-in, onboarding, dashboard, problems,
submissions, profile, leaderboard, contribution, and forum browsing, creation,
discussion-detail, and post-edit pages are implemented.
The administrator user-role management page and searchable user listing are
implemented, along with a student peer-tutor application and administrator
review workflow. The interface uses a high-contrast dark teal palette, animated
headings, and page-specific photographic backgrounds.

The current application is a single Next.js App Router project with:

- Next.js 16.5.1, React 19.3.1, and TypeScript 5
- PostgreSQL with Prisma
- Auth.js/NextAuth OTP credentials
- Zod request validation
- Pytest-based Python grading
- REST-style API route handlers
- Vitest unit tests

## Completed Development Steps

### 1. Application planning and architecture

- Defined the HuDe application brief and product goals.
- Documented the recommended Next.js/React/TypeScript architecture.
- Documented database entities and relationships.
- Documented the intended API endpoint surface.
- Added architecture notes under `docs/`.

### 2. Next.js project foundation

- Created the Next.js App Router project.
- Configured React 19 and strict TypeScript.
- Configured Tailwind CSS and global styles.
- Added the root layout and an authentication-aware root redirect.
- Added project scripts for development, build, lint, tests, type checking, and
  Prisma operations.
- Added environment templates and setup documentation.
- Added Next.js and Prisma configuration.

### 3. Database schema and migration

- Added a PostgreSQL Prisma schema.
- Added `User`, `Account`, `Session`, `VerificationToken`, `OtpCode`, and
  `OtpRequestLimit` authentication models.
- Added `AuthorizationAudit` for recorded authorization decisions.
- Added `TutorApplication` for student peer-tutor applications and review
  history.
- Added `Problem`, `ProblemPass`, and `Submission` models.
- Added `ContributionLog` for peer-tutor assistance records.
- Added `ForumPost` and `DiscussionReply` models.
- Added role, difficulty, submission-status, and contribution-status enums.
- Added indexes, uniqueness constraints, and foreign-key relationships.
- Added committed migrations for the initial schema, OTP request limits,
  authorization controls, problem-history protection, tutor applications,
  campus, LinkedIn URL, interesting fact, and contribution session hours.
- Applied the campus, LinkedIn URL, and interesting-fact migrations to the
  configured database.
- Added a shared Prisma client using the PostgreSQL adapter.

### 4. Authentication and authorization

- Configured Auth.js with a JWT session strategy and Prisma adapter.
- Added a credentials provider that accepts a six-digit OTP.
- Added WeThinkCode_ staff and student email-domain enforcement.
- Added OTP hashing, expiry, attempt limits, and consumption tracking.
- Added automatic user creation/updating after valid OTP verification.
- Added session helpers for the current user and role checks.
- Added role types for `STUDENT`, `PEER_TUTOR`, `LEAD_TUTOR`, and `ADMIN`.
- Added Auth.js GET/POST handlers.

### 5. Request validation

- Added Zod schemas for OTP requests, profile updates, avatar updates,
  tutor applications, problems, submissions, contributions, forum posts, and
  forum replies.
- Added validation for WeThinkCode email domains, required fields, lengths,
  numeric limits, enums, and CUID identifiers.
- Added shared JSON parsing, validation-error, and response helpers.

### 6. User profile and avatar APIs

- Implemented `GET /api/me`.
- Implemented `PATCH /api/me` for allowed profile updates.
- Implemented `PATCH /api/me/avatar`.
- Added campus selection to onboarding and profile updates for all account
  roles, with a custom campus name required for `OTHER`.
- Added an optional LinkedIn profile URL to onboarding and profile updates for
  all account roles.
- Added an optional 200-character interesting fact to onboarding and profile
  updates for all account roles.
- Validated avatar selections against the seven images provided in
  `public/avatars`; all roles can choose any supplied image.
- Scoped profile operations to the authenticated user.

### 7. Coding problem APIs

- Implemented `GET /api/problems` with difficulty, text-search, completion,
  and active-problem filters.
- Implemented `POST /api/problems` for authorized tutor roles.
- Implemented `GET /api/problems/[id]`.
- Implemented `PATCH /api/problems/[id]`.
- Added problem archive support.
- Included the current user's submission history on problem detail responses.
- Kept hidden test code out of public problem selections.

### 8. Isolated Pytest grading service

- Added `runPytest()` behind a dedicated grading service.
- Declared the Pytest runtime dependency in `requirements.txt`.
- Creates a temporary grading directory per submission.
- Writes the submitted solution and hidden test code to isolated files.
- Runs Python with `-I` and `pytest` in a temporary working directory.
- Applies a timeout and maximum output buffer.
- Disables user-site packages and bytecode writes.
- Returns pass, failure, or error status with score and captured output.
- Cleans up temporary files after grading.

### 9. Submission and grading APIs

- Implemented `POST /api/problems/[id]/submit`.
- Creates a submission record before grading.
- Runs the hidden test suite through the grading service.
- Stores status, score, stdout, and stderr.
- Awards problem points only on the first pass for a user/problem pair.
- Uses a database transaction and `ProblemPass` uniqueness to prevent
  duplicate point awards.
- Implemented `GET /api/submissions`.
- Implemented `GET /api/submissions/[id]`.
- Restricted submission reads to the owner, with lead-tutor/admin review
  access.

### 10. Peer-tutor contribution APIs

- Implemented `GET /api/contributions` with role-aware filtering.
- Implemented `POST /api/contributions` for tutor roles.
- Validates the assisted student, optional problem, session date, and session
  times.
- Restricts hours to weekdays, 08:00–17:00 South African time, and calculates
  session duration from the time-in/time-out values.
- Prevents tutors from logging their own assistance.
- Creates logs with `PENDING` status.
- Does not provide an approval endpoint; only IDC approves official log sheets
  submitted directly to supervisors.
- Implemented `GET /api/contributions/sheet` to generate an editable monthly
  Word evidence sheet from the current tutor's saved logs.

### 11. Unified leaderboard API

- Implemented `GET /api/leaderboard`.
- Supports role and timeframe filters.
- Includes first-pass problem points and previously awarded contribution
  points. HuDe no longer awards points by approving contribution logs.
- Supports all-time, seven-day, and thirty-day views.
- Ranks users by points.

### 12. Discussion forum APIs

- Implemented public forum post listing and search.
- Implemented authenticated post creation.
- Added problem-linked forum posts.
- Implemented single-post retrieval with ordered replies.
- Implemented post edit and delete for authors, lead tutors, and admins.
- Implemented reply creation.
- Implemented reply edit and delete for authors, lead tutors, and admins.
- Added hint-oriented nudges when content contains code blocks or answer-style
  headings.
- Added cascading database deletion for replies when a post is deleted.

### 13. Test coverage

- Added Vitest tests for the grading service.
- Added tests for forum nudges.
- Added tests for OTP domain validation, profile-update validation, and problem
  input validation.
- Added npm test support.

### 14. Database operations workflow

- Added Prisma 7 migration deployment, status, reset, and seed scripts.
- Configured the development seed through `prisma.config.ts`.
- Added an idempotent development seed for users, a problem, a problem pass,
  a pending contribution log, and forum content. Official log-sheet approval
  takes place outside HuDe through IDC.
- Added runtime `DATABASE_URL` validation.
- Added a database health check route at `GET /api/health/database`.
- Added a dedicated `DATABASE_URL_TEST` integration-test workflow.
- Added database operation documentation and README command references.

### 15. Authentication and onboarding flow

- Extracted OTP verification into a testable authentication service.
- Made OTP consumption conditional and atomic so concurrent verification
  requests cannot reuse the same code.
- Added database-backed per-email and per-IP OTP request limits.
- Added a two-step sign-in page with OTP request and verification forms.
- Added server actions for OTP delivery and credentials sign-in.
- Added a protected onboarding page where new accounts choose a display name,
  campus, avatar, and optional LinkedIn URL and interesting fact.
- Added a protected dashboard page and server-side sign-out action.
- Added server-side session guards for authenticated pages.
- Refreshes the JWT role from the database on session callbacks.
- Added a trusted `ADMIN` role-management API.
- Added a one-time administrator bootstrap command.
- Added focused authentication and validation tests.

### 16. Input validation workflow

- Added shared CUID route parameter schemas.
- Added shared query schemas for problem, submission, contribution, leaderboard,
  and forum filters.
- Added common JSON, query, and route-param parsing helpers.
- Converted API JSON schemas to strict Zod objects so unknown fields are
  rejected.
- Refactored API route handlers to validate JSON, route IDs, and query filters
  before database access.
- Preserved submission-limit behavior: missing limits default to 50, numeric
  values are clamped to 1–100, and malformed values return `400`.
- Rejects duplicate query keys instead of selecting a silent last value.
- Added focused parameter, query, malformed-JSON, and unknown-field tests.

### 17. Authorization controls

- Added typed API authorization helpers for session, role, ownership, and
  owner-or-reviewer checks.
- Refactored protected route handlers to use shared authorization behavior.
- Added `sessionVersion` to users and JWT session validation.
- Existing JWT sessions are invalidated when the database session version no
  longer matches.
- Added atomic administrator-role updates with a PostgreSQL advisory lock.
- Added last-administrator protection inside the role-update transaction.
- Added authorization audit storage for role changes.
- Added focused authorization and session-version tests.

### 18. Core business-rule services

- Extracted first-pass point awards into a transactional submission service.
- Added explicit submission state-transition validation.
- Removed contribution approval and rejection from HuDe; tutors submit official
  log sheets directly to supervisors, and only IDC may approve them.
- Added typed domain errors for invalid state, missing resources, conflicts,
  and forbidden operations.
- Extracted leaderboard calculation into a service.
- Time-based leaderboards now use `ProblemPass.createdAt` and stored
  `pointsAwarded` values.
- Previously awarded contribution points remain historical; HuDe no longer
  awards points through in-app log approval.
- Changed problem submission/pass foreign keys to `RESTRICT` so problem
  history cannot be deleted through the database.
- Added focused first-pass, contribution API, state-transition, and
  historical-leaderboard tests.

### 19. Centralized error handling

- Added a shared typed `AppError` hierarchy for authentication, authorization,
  validation, domain, rate-limit, and dependency failures.
- Added a shared API error mapper and route-handler wrapper.
- Added stable machine-readable error codes to API error responses.
- Added generic `500` responses for unexpected failures and safe server-side
  logging with request IDs.
- Classified database connection failures as `503` and known Prisma conflicts
  or missing records as `409` or `404`.
- Preserved invalid-OTP versus infrastructure-failure behavior during
  credentials authentication.
- Refactored API routes to use centralized error handling.
- Added focused mapper and OTP error-classification tests.
- Added route-handler operation tests covering the documented API endpoint
  surface.

### 20. Feature-facing application pages

- Added the authenticated root redirect to sign-in, onboarding, or dashboard.
- Expanded sign-in, onboarding, and dashboard pages with responsive layouts
  and role-aware feature navigation.
- Applied a high-contrast dark teal theme based on `#042A2B`, `#5EB1BF`,
  `#54F2F2`, and `#FCFCFC`.
- Recreated the HuDe wordmark as an inline SVG and added a full-width,
  single-column dashboard feature list with detailed descriptions, icons, and
  contextual navigation labels.
- Added subtle fade-up heading animations with support for reduced-motion
  preferences.
- Added a dark-overlay background image to app pages. The sign-in and onboarding
  pages use the resource-database image; dashboard, admin, contributions,
  forum, leaderboard, problems, profile, submissions, and tutor-application
  sections each use a distinct image from `public/background_images`.
- Applied each section's background consistently to its pages, loading states,
  and error states while retaining a mobile-friendly scrolling background.
- Added `/problems` with search, difficulty and completion filters, plus
  `/problems/[id]` with starter code, submission history, and solution
  submission.
- Added a problem-specific forum to `/problems/[id]`, with problem-linked
  questions, a pre-linked question form, and links into reply threads.
- Replaced the solution textarea with a Python-aware, syntax-highlighted editor
  with line numbers, four-space indentation, and automatic indentation.
- Added tutor-only `/problems/new` and `/problems/[id]/edit` pages for creating,
  updating, and archiving problems.
- Added authenticated `/submissions` history and `/submissions/[id]` detail
  pages, including reviewer access where permitted.
- Added `/profile` for viewing and updating profile details, display name,
  campus, avatar, LinkedIn URL, and interesting fact.
- Added `/leaderboard` with role and timeframe filters.
- Added loading and error boundaries and focused page/action tests for the
  implemented feature pages.

### 21. Tutoring contribution creation page

- Added the tutor-only `/contributions/new` page for peer tutors, lead tutors,
  and administrators.
- Added student selection with manual account-ID entry, excluding the current
  tutor, and an optional selection of active problems.
- Added date, time-in/time-out, summary, and optional proof fields with
  client-side pending, error, and success feedback.
- Restricts logged hours to weekdays between 08:00 and 17:00 South African
  time; the API calculates duration.
- Submits contribution logs through `POST /api/contributions`; successful logs
  are created as `PENDING`.
- Provides a download link to the updated month's editable Word evidence sheet
  after a log is saved.
- Instructs tutors to send their official log sheets directly to supervisors
  for IDC approval; HuDe does not approve or reject contribution logs.
- The API rejects self-logging and validates that the assisted account has the
  `STUDENT` role.
- Added a loading state, page error boundary, and focused authorization and
  option-loading tests.

### 22. Tutoring contribution log page

- Added the authenticated `/contributions` page for students, tutors, lead
  tutors, and administrators.
- Added role-aware filters for tutor, student, and problem, and loads visible
  logs through `GET /api/contributions`.
- Added responsive contribution cards with tutor/student labels, duration,
  summary, linked problem, and proof.
- Added latest-month and selected-month Word sheet downloads from saved logs;
  unavailable participant details and signatures are left blank for completion
  in Word.
- Explicitly states that only IDC approves official log sheets outside HuDe;
  there are no in-app verify/reject controls.
- Added empty, retryable error, and loading states, plus loading and error
  boundaries.

### 23. Public forum listing page

- Added the public `/forum` page with search by title or content and a linked
  problem filter.
- Loads posts from `GET /api/forum/posts` and displays authors, post previews,
  linked problems, timestamps, and reply counts.
- Added responsive discussion cards, a create-post link, loading and error
  states, and a filter-aware empty state.
- Added focused page and filter UI tests.

### 24. Authenticated forum post creation

- Added the authenticated `/forum/new` page with title, content, and optional
  active-problem selection.
- Submits post data to `POST /api/forum/posts` and redirects to the created
  discussion.
- Displays the hint-oriented nudges returned by the API before opening posts
  that trigger them.
- Added loading and error states plus focused authorization and form tests.

### 25. Public forum discussion detail

- Added the public `/forum/[id]` page, which loads post details and chronologically
  ordered replies from `GET /api/forum/posts/[id]`.
- Added authenticated reply creation through `POST /api/forum/posts/[id]/replies`.
- Added a link from discussion posts to the dedicated post editor, plus inline
  reply deletion actions for authors, lead tutors, and administrators; API
  authorization remains authoritative.
- Displays related problem details and hint-oriented nudges for post and reply
  content, with an explicit sign-in path for unauthenticated readers.
- Added responsive loading, empty, retryable error, and mutation feedback
  states, plus route and API response tests.

### 26. Forum post editing

- Added the authenticated `/forum/[id]/edit` page with existing values loaded
  from `GET /api/forum/posts/[id]`.
- Added client validation and `PATCH /api/forum/posts/[id]` updates, with the
  API enforcing author, lead-tutor, or administrator access.
- Added confirmed `DELETE /api/forum/posts/[id]` actions and a link to the
  editor from the discussion page.
- Added responsive loading, missing-post, authorization, and error states,
  plus focused page and API tests.

### 27. Forum reply editing

- Added the authenticated `/forum/[id]/replies/[replyId]/edit` page, loading
  the current reply through `GET /api/forum/posts/[id]`.
- Added reply updates through `PATCH /api/forum/posts/[id]/replies/[replyId]`
  with client validation and server-side owner/moderator authorization.
- Added confirmed reply deletion through
  `DELETE /api/forum/posts/[id]/replies/[replyId]`.
- Added an edit link from each reply, responsive loading and error feedback,
  and focused route tests.

### 28. Administrator user-role management page

- Added the admin-only `/admin/users/[id]/role` page with selected account
  details and the current role.
- Added valid role selection, an explicit confirmation step, and responsive
  loading, success, and error feedback.
- Prevented self-role changes in the interface while retaining the API-side
  authorization, self-change guard, role validation, and last-admin protection.
- Added page authorization, missing-user, self-target, and role-form tests.

### 29. Administrator user listing and search

- Added the admin-only `/admin` page with a recent-account list and
  case-insensitive name/email search.
- Added role badges and direct links to each account's role-management page.
- Added capped results, mobile-friendly account cards, empty states, retryable
  errors, and focused authorization and search tests.
- Queries account data directly in the protected server page; no public user
  listing API was added.

### 30. Peer tutor application and approval workflow

- Added `/tutor-application` for eligible students, with statement validation,
  pending/rejected history, confirmation, and submission feedback.
- Added `POST /api/tutor-applications`, restricted to student-domain accounts
  whose current database role is `STUDENT`; duplicate pending applications are
  rejected.
- Added `/admin/tutor-applications` and `PATCH
  /api/admin/tutor-applications/[id]` for administrator review.
- Approval atomically marks the application approved, assigns `PEER_TUTOR`,
  invalidates existing sessions, and records application and role audit events.
- Rejection preserves the student role and permits a later application.
- Added responsive loading and empty states, dashboard/admin navigation, and
  focused validation, service, and API route tests.
- Added a committed Prisma migration for the application status and history
  table. It must be deployed to the configured PostgreSQL database before the
  new pages can query it.

## Implemented API Surface

| Area | Routes |
| --- | --- |
| Authentication | `POST /api/auth/otp/request`, `/api/auth/[...nextauth]` |
| Admin roles | `PATCH /api/admin/users/[id]/role` |
| Tutor applications | `POST /api/tutor-applications`, `PATCH /api/admin/tutor-applications/[id]` |
| Health | `GET /api/health/database` |
| Profile | `GET /api/me`, `PATCH /api/me`, `PATCH /api/me/avatar` |
| Problems | `GET /api/problems`, `POST /api/problems`, `GET /api/problems/[id]`, `PATCH /api/problems/[id]` |
| Grading | `POST /api/problems/[id]/submit` |
| Submissions | `GET /api/submissions`, `GET /api/submissions/[id]` |
| Contributions | `GET /api/contributions`, `POST /api/contributions`, `GET /api/contributions/sheet` |
| Leaderboard | `GET /api/leaderboard` |
| Forum | `GET /api/forum/posts`, `POST /api/forum/posts`, `GET /api/forum/posts/[id]`, `PATCH /api/forum/posts/[id]`, `DELETE /api/forum/posts/[id]`, `POST /api/forum/posts/[id]/replies`, `PATCH /api/forum/posts/[id]/replies/[replyId]`, `DELETE /api/forum/posts/[id]/replies/[replyId]` |

## Current Limitations and Remaining Work

- OTP delivery is only wired through an optional webhook; no production email
  provider is configured.
- Grading currently executes a local Python/Pytest process. The architecture
  is isolated behind a service, but container/worker isolation is still
  future work.
- Database migrations require a configured PostgreSQL database.
- No end-to-end browser test suite is configured. Route-handler and focused
  page/action tests are present.
- The database integration test is skipped when `DATABASE_URL_TEST` is not
  configured.
- Latest focused contribution, API, page, validation, and Word-sheet tests
  pass (106 tests); typecheck, lint, and production build also pass. The
  generated Word document was checked as a valid DOCX archive with expected
  session content. A full test run previously reported two grading-service
  failures because Python's `pytest` module was unavailable; activate the
  project `.venv` or set `PYTHON_BIN` to its Python executable before running
  grading tests.
- The tutor-application migration is committed but has not been applied to the
  configured database. Run `npm run db:migrate:deploy` before using the new
  application pages against that database.
- The contribution session-hours migration is committed but has not been
  applied to the configured database. Deploy migrations before recording new
  tutoring sessions or generating monthly sheets.
- Production OTP delivery, deployment monitoring, and broader operational
  hardening still require configuration.

## Development Status

The backend foundation, core API feature flows, student-facing pages, peer
tutor application/review workflow, and administrator user-management pages
are implemented. Tutors record contribution logs in HuDe and submit their
official log sheets directly to supervisors for IDC approval; HuDe has no
contribution approval workflow. Monthly sheets are editable Word documents
generated from saved sessions. Next work includes deploying the pending
tutor-application and contribution-hours migrations, adding end-to-end testing,
and production hardening.

## Backend Feature Approval Checklist

Before approving a backend feature, check:

- [x] Does the endpoint perform the correct operation?
- [x] Is incoming data validated?
- [x] Are required fields checked?
- [x] Are database errors handled?
- [x] Are appropriate HTTP status codes returned?
- [x] Is authentication enforced where required?
- [x] Is user ownership verified?
- [x] Are sensitive fields excluded from responses?
- [x] Are automated tests included?
- [x] Do the tests pass?
