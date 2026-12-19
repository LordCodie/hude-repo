Here is a breakdown of the core database tables proposed for **HuDe**, including the tutor application workflow, explaining what each stores, how they connect, which fields are required vs. optional, what happens on deletion, and how user data access is controlled.

*(Note: The earlier proposal summarized the column names rather than defining a strict `NOT NULL` vs. nullable/default specification for every column, so below I note what is explicitly specified vs. what still needs to be locked down in your Prisma schema.)*

---

### 1. What Information Is Stored in Each Table

* **`User`:** Stores account identity, role (`STUDENT` or `PEER_TUTOR`), chosen display avatar key, optional LinkedIn profile URL and one interesting fact, campus selection (including a custom name for `OTHER`), points/score, and timestamps for WeThinkCode_ staff (`@wethinkcode.co.za`) and student (`@student.wethinkcode.co.za`) users.
* **`Problem`:** Stores coding challenge definitions—title, URL-friendly slug, problem description, difficulty (`EASY`, `MEDIUM`, or `HARD`), starter code, reference/path to the Pytest test suite, point value, creator reference, and creation timestamp.
* **`Submission`:** Stores each code attempt a user makes on a problem, including the submitted code, grading status (`PENDING`, `PASSED`, `FAILED`, or `ERROR`), numeric score, `stdout`/`stderr` output from Pytest, and timestamp.
* **`ContributionLog`:** Stores peer tutor session/assistance records—the logging tutor, assisted student, optional related problem, session date, start/end times, calculated duration, summary, optional proof, and timestamp. Session date/time fields are nullable for historical rows; new entries are restricted to weekdays between 08:00 and 17:00 South African time. Legacy status/verifier fields are retained for historical records; HuDe does not approve logs. Tutors send official log sheets to supervisors, and only IDC may approve them.
* **`DiscussionPost`:** Stores forum threads—author, optional linked problem, thread title, post body, and created/updated timestamps.
* **`DiscussionReply`:** Stores individual replies inside a discussion thread—parent post, reply author, reply body, and created/updated timestamps.
* **`TutorApplication`:** Stores a student’s peer-tutor application statement, current review status (`PENDING`, `APPROVED`, or `REJECTED`), optional reviewer, and review timestamps.



---

### 2. How the Tables Are Connected

All tables revolve around **`User`** and **`Problem`** using one-to-many relationships:

* **`User` $\rightarrow$ `Submission` (1:N):** One user can submit many solutions; each submission belongs to one user.
* **`Problem` $\rightarrow$ `Submission` (1:N):** One problem can receive many submissions; each submission targets one problem.
* **`User` (as Tutor) $\rightarrow$ `ContributionLog` (1:N):** A peer tutor logs many contribution entries via `tutorId`.
* **`User` (as Assisted Student) $\rightarrow$ `ContributionLog` (1:N, optional):** Links proof of which student (`studentId`) was helped, when applicable.
* **`User` (as Verifier) $\rightarrow$ `ContributionLog` (1:N, optional):** Links who verified/reviewed the log (`verifiedById`), if applicable.
* **`Problem` $\rightarrow$ `ContributionLog` (1:N, optional):** Optionally ties a tutoring log to a specific coding problem.
* **`User` $\rightarrow$ `DiscussionPost` & `DiscussionReply` (1:N):** Users author posts and replies.
* **`Problem` $\rightarrow$ `DiscussionPost` (1:N, optional):** Allows threads to be either general forum discussions or tied to a specific coding problem.
* **`DiscussionPost` $\rightarrow$ `DiscussionReply` (1:N):** Each post has zero or more replies.
* **`User` (as Applicant) $\rightarrow$ `TutorApplication` (1:N):** Students may keep prior applications and submit another after rejection; each application records its applicant and optional reviewing administrator.



---

### 3. Required vs. Optional Fields (and What Needs Schema Definition)

In the earlier summary, fields were listed by name rather than marked strictly as required or nullable. Based on the design notes:

| Table | Explicitly Optional / Conditional Fields | Core / Required Fields (to enforce in Prisma & Zod) | Needs Explicit Schema Rule |
| --- | --- | --- | --- |
| **`User`** | None listed as optional in the summary (though `points` can default to `0` and `avatarKey` may be set during onboarding). | `id`, `email` (unique, staff `@wethinkcode.co.za` or student `@student.wethinkcode.co.za`), `name`, `role`, `createdAt`, `updatedAt`. | Whether `avatarKey` has a default or is required before full access; whether `points` is stored/cached or computed. |
| **`Problem`** | None listed as optional in the summary. | `id`, `title`, `slug`, `description`, `difficulty`, `starterCode`, `pytestSuite` (reference/path), `points`, `createdById`, `createdAt`. | Exact type/format of `pytestSuite` (file path vs. stored test definition). |
| **`Submission`** | None listed as optional in the summary (`score`, `stdout`, `stderr` may be empty/null until grading completes). | `id`, `userId`, `problemId`, `code`, `status`, `createdAt`. | Whether `score`, `stdout`, and `stderr` are nullable while `PENDING`/`RUNNING`. |
| **`ContributionLog`** | `studentId` (optional or required depending on proof rules), `problemId` (optional), `verifiedById` (optional). | `id`, `tutorId`, `minutes` (or `hours`), `summary`, `status`, `createdAt`. | Whether `studentId` is mandatory to prove who was assisted; whether `updatedAt` is tracked. |
| **`DiscussionPost`** | `problemId` (optional—supports both general and problem-specific threads). | `id`, `authorId`, `title`, `body`, `createdAt`, `updatedAt`. | Whether `updatedAt` is needed on `ContributionLog` or `Submission`. |
| **`DiscussionReply`** | None listed as optional in the summary. | `id`, `postId`, `authorId`, `body`, `createdAt`, `updatedAt`. | Confirmation that `body` is non-empty via Zod. |

---

### 4. What Happens When a Record Is Deleted?

The earlier architecture note explicitly mentions cascading deletion for **`DiscussionPost` $\rightarrow$ `DiscussionReply**` (deleting a post cascades to its replies), while other delete behaviors were not yet specified in detail. In a relational database with Prisma, you will want to choose explicit `onDelete` rules so accidental deletes don't break auditability or history:

* **Deleting a `DiscussionPost`:** Cascades to delete its child `DiscussionReply` rows so orphan replies aren't left behind.


* **Deleting a `Problem`:** Be careful—if you cascade-delete `Submission` rows, you erase students' attempt history and potentially leaderboard audit context. Consider restricting deletion (`Restrict`) or soft-archiving problems once submissions exist.
* **Deleting or deactivating a `User`:** Because `ContributionLog` serves as proof of peer tutor hours and who was assisted, hard-deleting a user can either be blocked (`Restrict`) or paired with soft-deletion/anonymization (`isActive` / `deletedAt`) so historical tutoring logs and forum history remain intact.


* **Deleting a `ContributionLog` or `Submission`:** Generally should be restricted or audit-logged rather than silently deleted, especially once verified or scored, to prevent leaderboard/hour tampering.



---

### 5. How Users Are Prevented from Accessing Another User's Information

In HuDe, most learning content—problems, forum threads, and the unified leaderboard—is meant to be shared across the WeThinkCode community, while **account/profile actions and submissions/progress** must be protected:

1. **Authentication & Domain Gate:** Sign-in accepts WeThinkCode_ staff (`@wethinkcode.co.za`) and student (`@student.wethinkcode.co.za`) email addresses. Private routes and `/api/*` endpoints check the active Auth.js session and return `401 Unauthorized` if unauthenticated.


2. **Owner & Scope Checks in Queries:** Endpoints touching personal data or actions (such as `/api/me`, `/api/me/avatar`, and submission or contribution routes) scope database queries to `session.user.id` or explicitly check ownership/participation rather than trusting a user ID sent in the request body.
3. **Server-Side Role & Avatar Authorization:**
* Users cannot self-assign `PEER_TUTOR` on sign-up or via API requests; role changes must be restricted to trusted/admin flows.


* `PATCH /api/me/avatar` validates the requested `avatarKey` against the known image keys in `public/avatars`; all authenticated users may choose from the same supplied collection.


* `POST /api/tutor-applications` requires both a `STUDENT` role and a
  `@student.wethinkcode.co.za` account. Only an administrator can decide an
  application; approval promotes the student and invalidates their sessions
  inside the same transaction.




4. **External Contribution Approval & Grading:** HuDe does not approve or reject contribution logs. Tutors send official log sheets directly to supervisors, and only IDC may approve them. Student code runs in an isolated Pytest runner rather than inside the main web process.


5. **What is *not* yet detailed in the plan:** Whether individual `Submission` code/outputs (`stdout`/`stderr`) are private to the submitting `userId` (and perhaps tutors/admins) or visible to other students, and whether contribution logs are visible to all users or restricted to involved parties/reviewers—those access rules should be explicitly codified in your API route handlers.



---

Which of these **access or deletion rules** (such as submission privacy or whether contribution logs can be deleted/edited after creation) would you like to lock down next?
