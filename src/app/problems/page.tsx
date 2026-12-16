import type { Metadata } from "next";
import Link from "next/link";

import { getSessionUser } from "@/lib/auth/session";
import { listProblems } from "@/lib/services/problem.service";
import { problemListQuerySchema } from "@/lib/validations/query";

export const metadata: Metadata = {
  title: "Coding problems | HuDe",
  description: "Browse and filter HuDe coding problems.",
};

export const instant = false;

type ProblemsSearchParams = {
  difficulty?: string | string[];
  completed?: string | string[];
  q?: string | string[];
};

type ProblemsPageProps = {
  searchParams: Promise<ProblemsSearchParams>;
};

function normalizeSearchParams(params: ProblemsSearchParams) {
  const values = {
    ...(typeof params.difficulty === "string"
      ? { difficulty: params.difficulty }
      : {}),
    ...(typeof params.completed === "string"
      ? { completed: params.completed }
      : {}),
    ...(typeof params.q === "string" ? { q: params.q } : {}),
  };
  const parsed = problemListQuerySchema.safeParse(values);
  return {
    filters: parsed.success ? parsed.data : null,
    invalid:
      !parsed.success ||
      Array.isArray(params.difficulty) ||
      Array.isArray(params.completed) ||
      Array.isArray(params.q),
  };
}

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
  }).format(date);
}

export default async function ProblemsPage({
  searchParams,
}: ProblemsPageProps) {
  const params = await searchParams;
  const { filters, invalid } = normalizeSearchParams(params);
  const user = await getSessionUser();

  if (invalid || !filters) {
    return (
      <ProblemsLayout>
        <StateCard
          title="Invalid filters"
          description="Use a supported difficulty, completion filter, and search value."
          actionHref="/problems"
          actionLabel="Clear filters"
        />
      </ProblemsLayout>
    );
  }

  if (filters.completed && !user) {
    return (
      <ProblemsLayout>
        <StateCard
          title="Sign in to filter by completion"
          description="Completion filters are based on your submission history."
          actionHref="/sign-in"
          actionLabel="Sign in"
        />
      </ProblemsLayout>
    );
  }

  const problems = await listProblems({
    ...filters,
    userId: user?.id,
  });

  return (
    <ProblemsLayout>
      <section>
        <p className="text-sm font-semibold text-indigo-600">
          Coding practice
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Coding problems
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
          Browse challenges, search by topic, and choose a problem to start
          coding.
        </p>
      </section>

      <ProblemFilters filters={filters} />

      {problems.length === 0 ? (
        <StateCard
          title="No problems found"
          description="Try changing your filters or search for another topic."
          actionHref="/problems"
          actionLabel="Clear filters"
        />
      ) : (
        <section
          aria-label="Coding problem list"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {problems.map((problem) => (
            <Link
              key={problem.id}
              href={`/problems/${problem.id}`}
              className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${difficultyClasses(problem.difficulty)}`}
                >
                  {problem.difficulty.charAt(0) +
                    problem.difficulty.slice(1).toLowerCase()}
                </span>
                <span className="text-sm font-semibold text-indigo-600">
                  {problem.pointValue} pts
                </span>
              </div>
              <h2 className="mt-4 text-xl font-semibold text-zinc-950 group-hover:text-indigo-700">
                {problem.title}
              </h2>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600">
                {problem.description}
              </p>
              <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                <span className="text-xs text-zinc-500">
                  Added {formatDate(problem.createdAt)}
                </span>
                <span className="text-sm font-semibold text-indigo-600">
                  View problem
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </ProblemsLayout>
  );
}

function ProblemsLayout({ children }: { children: React.ReactNode }) {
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

function ProblemFilters({
  filters,
}: {
  filters: {
    difficulty?: "EASY" | "MEDIUM" | "HARD";
    completed?: "true" | "false";
    q?: string;
  };
}) {
  return (
    <form
      method="get"
      className="my-8 grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[minmax(0,1fr)_12rem_12rem_auto]"
    >
      <div>
        <label
          htmlFor="q"
          className="block text-sm font-medium text-zinc-900"
        >
          Search
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={filters.q ?? ""}
          placeholder="Title or description"
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
      </div>

      <div>
        <label
          htmlFor="difficulty"
          className="block text-sm font-medium text-zinc-900"
        >
          Difficulty
        </label>
        <select
          id="difficulty"
          name="difficulty"
          defaultValue={filters.difficulty ?? ""}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="">All difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="completed"
          className="block text-sm font-medium text-zinc-900"
        >
          Completion
        </label>
        <select
          id="completed"
          name="completed"
          defaultValue={filters.completed ?? ""}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="">Any status</option>
          <option value="true">Completed</option>
          <option value="false">Incomplete</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
        >
          Apply filters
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
