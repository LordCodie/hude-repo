import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { listSubmissions } from "@/lib/services/submission-list.service";
import { submissionListQuerySchema } from "@/lib/validations/query";

export const metadata: Metadata = {
  title: "My submissions | HuDe",
  description: "Review your HuDe submission history.",
};

export const instant = false;

type SubmissionsSearchParams = {
  userId?: string | string[];
  limit?: string | string[];
};

type SubmissionsPageProps = {
  searchParams: Promise<SubmissionsSearchParams>;
};

function normalizeSearchParams(params: SubmissionsSearchParams) {
  const values = {
    ...(typeof params.userId === "string"
      ? { userId: params.userId }
      : {}),
    ...(typeof params.limit === "string"
      ? { limit: params.limit }
      : {}),
  };
  const parsed = submissionListQuerySchema.safeParse(values);
  return {
    filters: parsed.success ? parsed.data : null,
    invalid:
      !parsed.success ||
      Array.isArray(params.userId) ||
      Array.isArray(params.limit),
  };
}

function statusClasses(status: string) {
  if (status === "PASSED") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "FAILED") {
    return "bg-amber-50 text-amber-700";
  }
  if (status === "ERROR") {
    return "bg-red-50 text-red-700";
  }
  return "bg-zinc-100 text-zinc-700";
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

export default async function SubmissionsPage({
  searchParams,
}: SubmissionsPageProps) {
  const params = await searchParams;
  const { filters, invalid } = normalizeSearchParams(params);
  const user = await getSessionUser();

  if (!user) {
    redirect("/sign-in");
  }

  if (invalid || !filters) {
    return (
      <SubmissionsLayout>
        <StateCard
          title="Invalid filters"
          description="Use a valid user ID and a numeric limit from 1 to 100."
          actionHref="/submissions"
          actionLabel="Clear filters"
        />
      </SubmissionsLayout>
    );
  }

  const reviewer =
    user.role === "LEAD_TUTOR" || user.role === "ADMIN";
  const requestedUserId = filters.userId;
  if (requestedUserId && requestedUserId !== user.id && !reviewer) {
    return (
      <SubmissionsLayout>
        <StateCard
          title="You cannot view those submissions"
          description="Submission history is restricted to your account unless you are a reviewer."
          actionHref="/submissions"
          actionLabel="View my submissions"
        />
      </SubmissionsLayout>
    );
  }

  const submissions = await listSubmissions({
    userId: requestedUserId ?? user.id,
    limit: filters.limit,
  });

  return (
    <SubmissionsLayout>
      <section>
        <p className="text-sm font-semibold text-indigo-600">
          Submission history
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          {requestedUserId && requestedUserId !== user.id
            ? "Reviewed submissions"
            : "My submissions"}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
          Review statuses, scores, timestamps, and the related coding
          problems.
        </p>
      </section>

      <SubmissionFilters
        limit={filters.limit}
        userId={requestedUserId}
        reviewer={reviewer}
      />

      {submissions.length === 0 ? (
        <StateCard
          title="No submissions found"
          description="Submit a solution from a coding problem to see it here."
          actionHref="/problems"
          actionLabel="Browse problems"
        />
      ) : (
        <section
          aria-label="Submission history"
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
        >
          <div className="hidden grid-cols-[minmax(0,1fr)_8rem_6rem_12rem_auto] gap-4 border-b border-zinc-200 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 md:grid">
            <span>Problem</span>
            <span>Status</span>
            <span>Score</span>
            <span>Submitted</span>
            <span className="sr-only">Action</span>
          </div>
          <ul className="divide-y divide-zinc-200">
            {submissions.map((submission) => (
              <li key={submission.id}>
                <Link
                  href={`/submissions/${submission.id}`}
                  className="group grid gap-4 px-5 py-5 transition hover:bg-indigo-50/40 focus:outline-none focus:ring-4 focus:ring-inset focus:ring-indigo-100 md:grid-cols-[minmax(0,1fr)_8rem_6rem_12rem_auto] md:items-center"
                >
                  <div>
                    <p className="font-semibold text-zinc-950 group-hover:text-indigo-700">
                      {submission.problem.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 md:hidden">
                      {formatDate(submission.createdAt)}
                    </p>
                  </div>
                  <div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(submission.status)}`}
                    >
                      {submission.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-950">
                    {submission.score}%
                  </p>
                  <p className="hidden text-sm text-zinc-600 md:block">
                    {formatDate(submission.createdAt)}
                  </p>
                  <span className="text-sm font-semibold text-indigo-600">
                    View
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SubmissionsLayout>
  );
}

function SubmissionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
            href="/dashboard"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Dashboard
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {children}
      </div>
    </main>
  );
}

function SubmissionFilters({
  limit,
  userId,
  reviewer,
}: {
  limit: number;
  userId?: string;
  reviewer: boolean;
}) {
  return (
    <form
      method="get"
      className="my-8 grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 sm:grid-cols-2 lg:max-w-2xl"
    >
      <div>
        <label
          htmlFor="limit"
          className="block text-sm font-medium text-zinc-900"
        >
          Number of submissions
        </label>
        <select
          id="limit"
          name="limit"
          defaultValue={String(limit)}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="10">10</option>
          <option value="25">25</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </select>
      </div>

      {reviewer ? (
        <div>
          <label
            htmlFor="userId"
            className="block text-sm font-medium text-zinc-900"
          >
            Student user ID
          </label>
          <input
            id="userId"
            name="userId"
            defaultValue={userId ?? ""}
            placeholder="CUID"
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      ) : null}

      <div className={reviewer ? "sm:col-span-2" : ""}>
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
        >
          Apply
        </button>
      </div>
    </form>
  );
}

function StateCard({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-zinc-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-600">
        {description}
      </p>
      <Link
        href={actionHref}
        className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
      >
        {actionLabel}
      </Link>
    </section>
  );
}
