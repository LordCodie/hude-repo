# Pages State

Use this document to track the implementation and approval of each HuDe page.

## Existing Pages

### `/sign-in`

#### The user should be able to

- Request a six-digit OTP with a student (`@student.wethinkcode.co.za`) or
  staff (`@wethinkcode.co.za`) email.
- Enter the OTP and sign in.
- See clear validation, rate-limit, and delivery-error messages.
- Continue to onboarding or the dashboard after authentication.

#### Include

- OTP request form.
- OTP verification form.
- Loading and disabled states.
- Server-action error messages.
- Redirect handling for authenticated users.

### `/onboarding`

#### The user should be able to

- Choose a display name.
- Choose from the available images in `public/avatars`.
- Select Rosebank, Central Johannesburg Campus, Ekhuruleni TVET Campus, or
  Other and enter the campus name when Other is selected.
- Optionally add an HTTPS LinkedIn profile URL.
- Optionally add one interesting fact about themselves, up to 200 characters.
- Complete onboarding.
- Continue to the dashboard.

#### Include

- Authenticated-page guard.
- Display-name and available-avatar validation.
- Preview all supplied avatar images during account setup.
- Required campus selection for every account role, with a custom name for
  Other.
- Optional LinkedIn profile URL validated against LinkedIn profile links.
- Optional single interesting fact, limited to 200 characters.
- Loading and error states.
- Redirect when onboarding is already complete.

### `/dashboard`

#### The user should be able to

- View their name, role, and points.
- Navigate to the available feature pages.
- Sign out.

#### Include

- Authenticated-page guard.
- Redirect to onboarding when setup is incomplete.
- Role-aware navigation.
- Current-user summary.
- Sign-out action.

### `/`

#### The user should be able to

- Be redirected to sign-in when unauthenticated.
- Be redirected to onboarding when setup is incomplete.
- Be redirected to the dashboard when setup is complete.

#### Include

- Authentication-aware redirect.
- Profile onboarding-status lookup.
- Safe handling when the current user is missing.

## Core Student Pages

### `/problems`

#### The user should be able to

- Browse coding problems.
- Filter problems by difficulty.
- Search by title or description.
- Filter by completed or incomplete status.
- Open a problem to view details and submit a solution.

#### Include

- `GET /api/problems`.
- Difficulty, search, and completion filters.
- Empty, loading, and error states.
- Public access for general problem browsing.
- Authentication-required behavior for completion filters.

### `/problems/[id]`

#### The user should be able to

- Read the problem description and starter code.
- View point value and difficulty.
- Review their submission history for the problem.
- Submit code and view the grading result.
- Open a dedicated forum for this problem, ask a question, and read and reply
  to questions from other students and peer tutors.

#### Include

- `GET /api/problems/[id]`.
- `POST /api/problems/[id]/submit`.
- Problem-linked forum threads from `GET /api/forum/posts?problemId=[id]`.
- A question flow linked to the current problem through
  `POST /api/forum/posts`.
- Thread replies through `GET /api/forum/posts/[id]` and
  `POST /api/forum/posts/[id]/replies`.
- Python code editor with syntax highlighting, line numbers, keyboard
  indentation, and automatic indentation on new lines.
- Submission status, score, stdout, and stderr.
- Dedicated empty, loading, and error states for the problem forum.
- Loading, validation, and grading-error states.
- Hidden test code excluded from the page.

### `/submissions`

#### The user should be able to

- View their submission history.
- Filter or limit displayed submissions.
- Open an individual submission.

#### Include

- `GET /api/submissions`.
- Submission status, score, timestamp, and problem title.
- Empty, loading, and error states.
- User-scoped data.
- Reviewer access when the current role permits it.

### `/submissions/[id]`

#### The user should be able to

- View submission status and score.
- Review submitted code.
- Read stdout and stderr.
- Navigate to the related problem.

#### Include

- `GET /api/submissions/[id]`.
- Ownership or reviewer authorization.
- Problem details.
- Safe handling of missing submissions.
- Sensitive fields excluded from the response.

### `/leaderboard`

#### The user should be able to

- View ranked users.
- Filter by role.
- Filter by all-time, seven-day, or thirty-day timeframe.
- Understand how points are earned.

#### Include

- `GET /api/leaderboard`.
- Role and timeframe filters.
- Rank, name, role, and points.
- Empty, loading, and error states.
- Correct first-pass scoring while preserving previously awarded contribution
  points as historical.

### `/profile`

#### The user should be able to

- View their profile details.
- Update their display name.
- Update their avatar from the supplied image collection.
- View and update their campus, including a custom campus name for Other.
- Add, update, or remove an optional LinkedIn profile URL.
- Add, update, or remove one interesting fact about themselves.
- See their current role and points.

#### Include

- `GET /api/me`.
- `PATCH /api/me`.
- `PATCH /api/me/avatar`.
- Authenticated-page guard.
- Selection from all supplied avatars for every account role.
- Safe external link to the saved LinkedIn profile.
- Display the saved interesting fact.
- Loading, validation, and save-error states.
- Sensitive fields excluded from responses.

## Tutor Pages

### `/problems/new`

#### The user should be able to

- Create a coding problem.
- Provide title, description, starter code, hidden tests, difficulty, and points.
- Submit the problem for use by students.

#### Include

- `POST /api/problems`.
- Tutor, lead-tutor, or administrator authorization.
- Zod-aligned form validation.
- Loading and error states.
- Redirect to the created problem after success.

### `/problems/[id]/edit`

#### The user should be able to

- Update problem details.
- Archive a problem.
- Preserve submission history.

#### Include

- `GET /api/problems/[id]`.
- `PATCH /api/problems/[id]`.
- Tutor, lead-tutor, or administrator authorization.
- Existing-value loading.
- Validation and save-error states.
- Archive confirmation.

### `/contributions/new`

#### The user should be able to

- Log tutoring assistance.
- Select or enter the assisted student.
- Link an optional problem.
- Enter the session date, time in, time out, summary, and optional proof.
- Log hours only Monday to Friday, between 08:00 and 17:00 South African time.
- Let HuDe calculate the session duration from the start and end times.
- Save a tutoring log.
- Send the official log sheet directly to their supervisor for IDC approval.

#### Include

- `POST /api/contributions`.
- Tutor, lead-tutor, or administrator authorization.
- Server-side weekday and IDC time-window validation.
- Student and optional problem validation.
- Prevent logging assistance for themselves.
- Explain that HuDe records logs but does not approve them; only IDC may
  approve contribution logs.
- Loading and error states.
- Redirect or success feedback after creation.

### `/contributions`

#### The user should be able to

- View contribution logs relevant to their role.
- Filter by tutor, student, or problem.
- See a reminder to send official log sheets directly to supervisors.
- Download the latest monthly Word log sheet or generate one for a selected
  month from their saved tutoring sessions.
- Edit the downloaded sheet to complete unavailable ID, supervisor, and
  signature details before submission.

#### Include

- `GET /api/contributions`.
- `GET /api/contributions/sheet` for the latest or a selected month's editable
  Word document, scoped to the signed-in tutor's own logs.
- Role-aware visibility.
- No in-app approval or rejection controls; only IDC approves log sheets
  outside HuDe.
- Ownership and visibility authorization.
- Loading, empty, and error states.

## Forum Pages

### `/forum`

#### The user should be able to

- Browse forum posts.
- Search by title or content.
- Filter by linked problem.
- Open a post or create a new post.

#### Include

- `GET /api/forum/posts`.
- Search and problem filters.
- Reply counts.
- Empty, loading, and error states.
- Public read access.

### `/forum/new`

#### The user should be able to

- Create a general or problem-linked forum post.
- Enter a title and content.
- Receive hint-oriented nudges where appropriate.

#### Include

- `POST /api/forum/posts`.
- Authenticated-page guard.
- Optional problem selection.
- Validation and error states.
- Redirect to the created post.
- Hint nudges returned by the API.

### `/forum/[id]`

#### The user should be able to

- Read a forum post.
- Read ordered replies.
- Add a reply.
- Edit or delete their own post or reply where permitted.

#### Include

- `GET /api/forum/posts/[id]`.
- `POST /api/forum/posts/[id]/replies`.
- Authenticated reply creation.
- Ownership and moderator actions.
- Hint nudges.
- Loading, empty, and error states.

### `/forum/[id]/edit`

#### The user should be able to

- Edit their own forum post.
- Delete their own forum post where permitted.

#### Include

- `GET /api/forum/posts/[id]`.
- `PATCH /api/forum/posts/[id]`.
- `DELETE /api/forum/posts/[id]`.
- Ownership or moderator authorization.
- Existing-value loading.
- Confirmation before deletion.
- Validation and error states.

### `/forum/[id]/replies/[replyId]/edit`

#### The user should be able to

- Edit their own reply.
- Delete their own reply where permitted.

#### Include

- `PATCH /api/forum/posts/[id]/replies/[replyId]`.
- `DELETE /api/forum/posts/[id]/replies/[replyId]`.
- Ownership or moderator authorization.
- Existing-value loading.
- Confirmation before deletion.
- Validation and error states.

## Administrator Pages

### `/admin/users/[id]/role`

Implementation status: Implemented.

#### The user should be able to

- View the selected user’s current role.
- Assign a valid role.
- Receive feedback when the change is not allowed.

#### Include

- `PATCH /api/admin/users/[id]/role`.
- Administrator authorization.
- Role-selection validation.
- Last-administrator protection.
- Prevent changing their own role.
- Loading, confirmation, and error states.

### `/admin`

Implementation status: Implemented.

#### The user should be able to

- Access administrator-only controls.
- Find a user whose role needs updating.
- Navigate to role-management actions.

#### Include

- Administrator-page guard.
- User search or list capability.
- Links to `/admin/users/[id]/role`.
- Empty, loading, and error states.
- A backend user-list or user-search endpoint if it is added.

### `/tutor-application`

Implementation status: Implemented.

#### The user should be able to

- Apply to become a peer tutor using their student account.
- See whether an application is pending or was previously rejected.
- Submit a new application after rejection.

#### Include

- `POST /api/tutor-applications`.
- Student-domain and `STUDENT` role eligibility checks.
- Application statement validation and pending-application protection.
- Confirmation, loading, success, and error states.
- Responsive application form.

### `/admin/tutor-applications`

Implementation status: Implemented.

#### The administrator should be able to

- Read pending student applications.
- Approve or reject an application.
- Receive feedback when a decision cannot be applied.

#### Include

- Administrator-page guard.
- `PATCH /api/admin/tutor-applications/[id]`.
- Confirmation, loading, success, and error states.
- Approval assigns `PEER_TUTOR`, invalidates existing sessions, and records
  authorization audit entries.
- Rejection leaves the student role unchanged and allows later resubmission.
- Empty and loading states.
