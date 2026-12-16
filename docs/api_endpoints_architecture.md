### 1. Feature-by-Feature Coverage Audit

| Essential Feature / Requirement | Previously Proposed Endpoints | Coverage Status & What Was Missing |
| --- | --- | --- |
| **Email OTP Auth & WeThinkCode_ Email Gate** | `/api/auth/[...nextauth]` | **Partial:** Auth.js handles sessions, but explicit email OTP request/verification flows, student/staff domain gating, and onboarding state should be clear. |
| **Profile & Role-Gated Avatar** | `GET /api/me`, `PATCH /api/me/avatar` | **Mostly Covered:** Needs onboarding/profile update support (e.g., display name) and server-side role/avatar enforcement. |
| **Coding Problems** | `GET /api/problems`, `GET /api/problems/[id]`, `POST /api/problems` | **Gap:** Missing problem edit/archive (`PATCH` / `DELETE` or archive) and viewing a user's past submissions on a problem. |
| **Pytest Grading & Submissions** | `POST /api/problems/[id]/submit` | **Gap:** Missing endpoints to inspect submission status/results (`GET /api/submissions/[id]`) or list a user's submission history (`GET /api/submissions`). |
| **Peer Tutor Contributions & Verification** | `GET /api/contributions`, `POST /api/contributions`, `PATCH /api/contributions/[id]/verify` | **Gap:** Missing student/reviewer confirmation or dispute/rejection clarity, and lookup of `@student.wethinkcode.co.za` students to link as assisted (`studentId`) as proof. |
| **Unified Leaderboard** | `GET /api/leaderboard` | **Covered (Needs Rules):** Endpoint exists; scoring rules (first-time pass + verified contribution points) must be enforced in `leaderboard.service.ts`. |
| **Discussion Forum (Hint-Nudged)** | `GET /api/forum/posts`, `POST /api/forum/posts`, `GET /api/forum/posts/[id]`, `POST /api/forum/posts/[id]/replies` | **Gap:** Missing post/reply update or delete (`PATCH` / `DELETE`) and optional server-side hint/solution-spoiler check or guidance metadata.

 |

---

### 2. Recommended API Endpoints (Complete Set)

* **Authentication & Session**
* `POST /api/auth/otp/request`: Validates a WeThinkCode_ student (`@student.wethinkcode.co.za`) or staff (`@wethinkcode.co.za`) email with Zod and sends/issues a one-time sign-up/sign-in code (or delegates to your OTP provider/Auth.js flow).
* `/api/auth/[...nextauth]`: Handles Auth.js session retrieval, OTP/session verification, and sign-out while enforcing the student/staff email-domain check.


* **User Profile & Avatar**
* `GET /api/me`: Returns the authenticated user's profile (`id`, `name`, `email`, `role`, `avatarKey`, `points`) scoped to `session.user.id`.
* `PATCH /api/me`: Updates allowed profile fields (such as `name` or onboarding completion) without allowing self-elevation of `role` or `points`.
* `PATCH /api/me/avatar`: Validates `avatarKey` with Zod and checks that tutor-only avatars are only set when the user's role is `PEER_TUTOR`.

* **Peer Tutor Applications**
* `POST /api/tutor-applications`: Allows a signed-in `STUDENT` with a
  `@student.wethinkcode.co.za` address to submit a validated application
  statement. A student may not have more than one pending application.
* `PATCH /api/admin/tutor-applications/[id]`: Allows an administrator to
  approve or reject a pending application. Approval atomically assigns
  `PEER_TUTOR`, invalidates existing sessions, and records audit entries;
  rejection leaves the applicant's role unchanged.


* **Coding Problems**
* `GET /api/problems`: Lists problems (filterable by `difficulty`, `q`, or completion status) without exposing hidden test internals unnecessarily.
* `GET /api/problems/[id]`: Returns problem details, starter code, point value, and the current user's submission history/status for that problem.
* `POST /api/problems`: Creates a new problem (restricted to authorized creators/tutors/admins; validates input with Zod).
* `PATCH /api/problems/[id]`: Updates or archives a problem (restricted to authorized roles; avoids destructive deletion once submissions exist).


* **Submissions & Pytest Grading**
* `POST /api/problems/[id]/submit`: Validates submitted code with Zod, creates a `Submission` record, invokes `grading.service.ts` (isolated Pytest runner), updates score/status/`stdout`/`stderr`, awards first-time pass points once, and returns the grading result.
* `GET /api/submissions`: Lists submissions scoped to `session.user.id` (or authorized reviewers) so users cannot arbitrarily read another student's private attempts.
* `GET /api/submissions/[id]`: Fetches grading status, test output, and score for a single submission after checking ownership/authorization.


* **Peer Tutor Contribution Logs & Proof**
* `GET /api/contributions`: Lists `ContributionLog` entries filtered by `tutorId`, `studentId`, `problemId`, or `status` (`PENDING`, `VERIFIED`, `REJECTED`), respecting visibility rules.
* `POST /api/contributions`: Allows a `PEER_TUTOR` to log session duration, summary, optional `problemId`, and `studentId` (proof of assisted student) with initial `PENDING` status.
* `PATCH /api/contributions/[id]/verify`: Transitions a log to `VERIFIED` or `REJECTED` (recording `verifierId` / timestamp) under your chosen verification rule (e.g., assisted student confirmation or admin/lead-tutor approval), triggering point updates only upon verification.


* **Unified Leaderboard**
* `GET /api/leaderboard`: Returns ranked `User` entries combining first-time problem pass points and verified contribution points, with optional filters (such as role or timeframe).


* **Discussion Forum**
* `GET /api/forum/posts`: Lists threads with optional `problemId` or search query filters and reply counts.
* `POST /api/forum/posts`: Creates a new thread (general or problem-linked), validating content and applying hint/question nudges where appropriate.
* `GET /api/forum/posts/[id]`: Returns a single thread along with its ordered `DiscussionReply` items.
* `POST /api/forum/posts/[id]/replies`: Adds a reply from an authenticated user, nudging toward hints/questions rather than pasting full answers.
* `PATCH /api/forum/posts/[id]` & `DELETE /api/forum/posts/[id]` (and reply equivalents): Allows the `authorId` (or moderator) to edit or remove their own post/reply, cascading child replies when a post is deleted.





---

### 3. Essential Backend Guardrails Across Routes

Every non-auth route should consistently apply four rules:

1. **Session & Domain Enforcement:** Return `401 Unauthorized` if unauthenticated and `403 Forbidden` if the user's role or ownership does not permit the action.
2. **Zod Validation First:** Parse and validate request bodies, query params, and route IDs before touching Prisma or the grader.
3. **Server-Derived Identity & Points:** Always derive `userId` / `authorId` / `tutorId` from the session—never trust client-sent user IDs or point totals.
4. **Idempotent Point Rules:** Ensure repeated submissions on an already-passed problem or repeated calls on an already-verified log do not double-count points.



---
