import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { getSubmissionDetail } from "@/lib/services/submission-detail.service";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Submission details | HuDe",
  description: "Review a HuDe submission and grading output.",
};

export const instant = false;

type SubmissionPageProps = {
  params: Promise<{ id: string }>;
};

function statusClasses(status: string) {
  if (status === "PASSED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "FAILED") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (status === "ERROR") {
    return "border-red-200 bg-red-50 text-red-800";
  }
  return "border-zinc-200 bg-zinc-50 text-zinc-700";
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

export default async function SubmissionPage({
  params,
}: SubmissionPageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }

  const reviewer =
    user.role === "LEAD_TUTOR" || user.role === "ADMIN";
  let submission;
  try {
    submission = await getSubmissionDetail(
      parsed.data.id,
      user.id,
      reviewer,
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AppError" &&
      "status" in error &&
      error.status === 404
    ) {
      notFound();
    }
    if (
      error instanceof Error &&
      error.name === "AppError" &&
      "status" in error &&
      error.status === 403
    ) {
      redirect("/submissions");
    }
    throw error;
  }

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              H
            </span>
            <span className="text-xl font-semibold">HuDe</span>
          </Link>
          <Link
            href="/submissions"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            All submissions
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-indigo-600">
            Submission details
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {submission.problem.title}
          </h1>
          <p className="mt-3 text-sm text-zinc-600">
            Submitted {formatDate(submission.createdAt)}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div
              className={`rounded-xl border p-4 ${statusClasses(submission.status)}`}
            >
              <p className="text-sm font-medium">Status</p>
              <p className="mt-1 text-xl font-semibold">
                {submission.status}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm font-medium text-zinc-500">Score</p>
              <p className="mt-1 text-xl font-semibold">
                {submission.score}%
              </p>
            </div>
          </div>

          <Link
            href={`/problems/${submission.problem.id}`}
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            View related problem
          </Link>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold">Submitted code</h2>
          <pre className="mt-5 max-h-[32rem] overflow-auto rounded-xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-100 whitespace-pre-wrap">
            {submission.code}
          </pre>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <OutputCard
            title="stdout"
            value={submission.stdout}
            empty="No standard output was captured."
          />
          <OutputCard
            title="stderr"
            value={submission.stderr}
            empty="No standard error was captured."
          />
        </section>
      </div>
    </main>
  );
}

function OutputCard({
  title,
  value,
  empty,
}: {
  title: string;
  value: string | null;
  empty: string;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      {value ? (
        <pre className="mt-5 max-h-80 overflow-auto rounded-xl bg-zinc-950 p-4 text-sm leading-6 text-zinc-100 whitespace-pre-wrap">
          {value}
        </pre>
      ) : (
        <p className="mt-5 rounded-xl bg-zinc-50 p-4 text-sm text-zinc-600">
          {empty}
        </p>
      )}
    </section>
  );
}
