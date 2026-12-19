I am planning to build an application.

	Here is my application brief:

	# Application Brief

	## Application Name
		- HuDe

	## Application Overview
		- HuDe is a peer-to-peer coding solutions and tutoring platform tailored for WeThinkCode_ students (wethinkcode.co.za)
. It bridges two key gaps: giving students a safe, low-pressure way to get help outside office hours, and giving peer tutors a reliable way to log hours and prove who they helped—alongside coding problems, a unified leaderboard, Pytest-backed grading, and a discussion forum.

	## Problem Being Solved
		- the app is built specifically for student peer tutors to be able to guide and their students through coding problems.

	## Target Users
		- the app is meant to solve the problem of students not having access to peer tutors all the time plus, some students are afraid of approaching peer tutors, the peer tutors also need to serve their hours and be able to provide proof of the people they assited. The app is meant to be a solution for both parties involved. 

	## Core Features
		1. Coding problems. 
		2. A coding Leaderboard for students and peer tutors in one - If points are awarded freely for duplicate submissions or unverified logs, rankings can be inflated easily. Decide exact point rules upfront (e.g., first-time problem pass points + verified tutoring points).
		3. A contribution tracking system for peer tutors to be able to prove their hours and contribution.
		4. A grading capability.
		5. Discussion forum between peer tutors and students - students should be nudged toward hints/questions

	## User Authentication
		- Authentication will be required and only people with 'wethinkcode.co.za' email domain may sign upt hat stores email, display picture (options provided by app) - one for tutors and seperate for students which also includes tutors.
		- Separate role assignment from sign-up. Tutors send official contribution log sheets directly to their supervisors; only IDC may approve them, outside HuDe.
		- users must use email otp for sign-up.

	## Database Requirements
		- Application needs to store users account information, code problems, discusion forum and a contribution logging system for peer tutors.

	## External Integrations
	- The only external/secondary runtime integration needed is invoking Pytest against submitted student code
. Even if you start with a local Python + Pytest runner inside Codespaces for an MVP, design grading.service.ts behind a clean interface so you can later point it to an isolated container or separate grading worker without changing the rest of the app.

	## Preferred Technology Stack
	- Frontend & Full-Stack Framework: Next.js (App Router) with React and TypeScript
	- Styling: Tailwind CSS
	- Validation: Zod
	- Authentication: Auth.js (NextAuth)
	- Database & ORM: PostgreSQL + Prisma
	- Grading Engine: Pytest (executed in an isolated runner/container)
	- Development Environment: GitHub Codespaces - Different contributors starting Codespaces may hit missing Python packages or database setup issues unless PostgreSQL, Node, and Python/Pytest dependencies are documented or configured consistently.

	## Additional Requirements
	not yet

Before writing any code, analyse the requirements and propose:

1. Recommended technology stack.
2. Frontend architecture.
3. Backend architecture.
4. Database structure.
5. Database relationships.
6. API endpoints.
7. Authentication approach.
8. Main application pages.
9. Recommended folder structure.
10. External services and integrations.

Explain the purpose of each component in simple language.

Identify any architectural risks or missing requirements.

Do not write code yet.


	
