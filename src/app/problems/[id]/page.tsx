import { BrandLogo } from "@/components/brand/brand-logo";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ForumPostList } from "@/components/forum/forum-post-list";
import { ProblemSubmissionForm } from "@/components/problems/problem-submission-form";
import { getSessionUser } from "@/lib/auth/session";
import { getProblemDetail } from "@/lib/services/problem.service";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Coding problem | HuDe",
  description: "Read a HuDe coding problem and submit a solution.",
};

export const instant = false;

type ProblemPageProps = {
  params: Promise<{ id: string }>;
};

function difficultyClasses(difficulty: string) {
  if (difficulty === "EASY") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (difficulty === "MEDIUM") {
    return "bg-amber-50 text-amber-700";
  }
  return "bg-rose-50 text-rose-700";
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function ProblemPage({
  params,
}: ProblemPageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

  const user = await getSessionUser();
  const problem = await getProblemDetail(
    parsed.data.id,
    user?.id,
  );
  if (!problem) {
    notFound();
  }

  const submissions = user ? problem.submissions : [];

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <BrandLogo />
          </Link>
          <Link
            href="/problems"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            All problems
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${difficultyClasses(problem.difficulty)}`}
            >
              {problem.difficulty.charAt(0) +
                problem.difficulty.slice(1).toLowerCase()}
            </span>
            <span className="text-sm font-semibold text-indigo-600">
              {problem.pointValue} points
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            {problem.title}
          </h1>
          <p className="mt-4 max-w-4xl whitespace-pre-wrap text-base leading-7 text-zinc-600">
            {problem.description}
          </p>
        </section>

        <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold">Starter code</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Use this code as a starting point. Your solution is graded
              against hidden tests.
            </p>
            <pre className="mt-5 max-h-[28rem] overflow-auto rounded-xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-100 whitespace-pre-wrap">
              {problem.starterCode}
            </pre>
          </section>

          <aside className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold">Your submissions</h2>
            {!user ? (
              <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                <p className="text-sm leading-6 text-indigo-900">
                  Sign in to view your submission history and submit code.
                </p>
                <Link
                  href="/sign-in"
                  className="mt-3 inline-block text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  Sign in
                </Link>
              </div>
            ) : submissions.length === 0 ? (
              <p className="mt-5 text-sm leading-6 text-zinc-600">
                You have not submitted this problem yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {submissions.map((submission) => (
                  <li
                    key={submission.id}
                    className="rounded-xl border border-zinc-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">
                        {submission.status}
                      </span>
                      <span className="text-sm font-semibold text-indigo-600">
                        {submission.score}%
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-zinc-500">
                      {formatDate(submission.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold">Submit your solution</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Your code is sent to the isolated Pytest grader.
          </p>
          {!user ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-900">
                Sign in before you can run tests.
              </p>
              <Link
                href="/sign-in"
                className="mt-3 inline-block text-sm font-semibold text-amber-900 underline"
              >
                Sign in to submit
              </Link>
            </div>
          ) : null}
          <div className="mt-6">
            <ProblemSubmissionForm
              problemId={problem.id}
              starterCode={problem.starterCode}
              authenticated={Boolean(user)}
            />
          </div>
        </section>

        <section
          aria-labelledby="problem-forum-heading"
          className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="problem-forum-heading"
                className="text-2xl font-semibold"
              >
                Questions about this problem
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                Ask for help or share a hint. Students and peer tutors can
                respond in each discussion.
              </p>
            </div>
            <Link
              href={
                user
                  ? `/forum/new?problemId=${encodeURIComponent(problem.id)}`
                  : "/sign-in"
              }
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            >
              {user ? "Ask a question" : "Sign in to ask a question"}
            </Link>
          </div>
          <div className="mt-6">
            <ForumPostList
              fixedProblemId={problem.id}
              problems={[
                {
                  id: problem.id,
                  title: problem.title,
                  difficulty: problem.difficulty,
                  archived: problem.archived,
                },
              ]}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
