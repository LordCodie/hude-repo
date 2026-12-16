import type { Metadata } from "next";
import Link from "next/link";

import {
  calculateLeaderboard,
  type LeaderboardRole,
  type LeaderboardTimeframe,
} from "@/lib/services/leaderboard.service";
import { leaderboardQuerySchema } from "@/lib/validations/query";

export const metadata: Metadata = {
  title: "Leaderboard | HuDe",
  description: "View HuDe rankings by role and timeframe.",
};

export const instant = false;

type LeaderboardSearchParams = {
  role?: string | string[];
  timeframe?: string | string[];
};

type LeaderboardPageProps = {
  searchParams: Promise<LeaderboardSearchParams>;
};

function normalizeSearchParams(params: LeaderboardSearchParams) {
  const values = {
    ...(typeof params.role === "string"
      ? { role: params.role }
      : {}),
    ...(typeof params.timeframe === "string"
      ? { timeframe: params.timeframe }
      : {}),
  };
  const parsed = leaderboardQuerySchema.safeParse(values);
  return {
    filters: parsed.success ? parsed.data : null,
    invalid:
      !parsed.success ||
      Array.isArray(params.role) ||
      Array.isArray(params.timeframe),
  };
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function LeaderboardPage({
  searchParams,
}: LeaderboardPageProps) {
  const params = await searchParams;
  const { filters, invalid } = normalizeSearchParams(params);

  if (invalid || !filters) {
    return (
      <LeaderboardLayout>
        <StateCard
          title="Invalid filters"
          description="Choose a supported role and timeframe."
          actionHref="/leaderboard"
          actionLabel="Clear filters"
        />
      </LeaderboardLayout>
    );
  }

  const ranking = await calculateLeaderboard(
    filters.role as LeaderboardRole | undefined,
    filters.timeframe as LeaderboardTimeframe,
  );

  return (
    <LeaderboardLayout>
      <section>
        <p className="text-sm font-semibold text-indigo-600">
          Community rankings
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Leaderboard
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
          Rankings combine first-pass problem points and verified tutoring
          contribution points.
        </p>
      </section>

      <LeaderboardFilters
        role={filters.role}
        timeframe={filters.timeframe}
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          {ranking.length === 0 ? (
            <StateCard
              title="No rankings found"
              description="No users match this role and timeframe."
              actionHref="/leaderboard"
              actionLabel="Clear filters"
            />
          ) : (
            <div
              aria-label="Leaderboard rankings"
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
            >
              <div className="hidden grid-cols-[4rem_minmax(0,1fr)_8rem_6rem] gap-4 border-b border-zinc-200 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 md:grid">
                <span>Rank</span>
                <span>User</span>
                <span>Role</span>
                <span className="text-right">Points</span>
              </div>
              <ol className="divide-y divide-zinc-200">
                {ranking.map((entry) => (
                  <li
                    key={entry.id}
                    className="grid gap-3 px-5 py-5 md:grid-cols-[4rem_minmax(0,1fr)_8rem_6rem] md:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-9 items-center justify-center rounded-full text-sm font-bold ${
                          entry.rank <= 3
                            ? "bg-indigo-600 text-white"
                            : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {entry.rank}
                      </span>
                      <span className="text-sm font-medium text-zinc-500 md:hidden">
                        Rank
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-950">
                        {entry.name ?? "Unnamed user"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500 md:hidden">
                        {formatRole(entry.role)}
                      </p>
                    </div>
                    <p className="hidden text-sm text-zinc-600 md:block">
                      {formatRole(entry.role)}
                    </p>
                    <p className="text-xl font-semibold text-indigo-600 md:text-right">
                      {entry.points}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <aside className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
          <h2 className="text-xl font-semibold text-indigo-950">
            How points are earned
          </h2>
          <ul className="mt-4 space-y-4 text-sm leading-6 text-indigo-900">
            <li>
              <strong className="block text-indigo-950">
                First-pass problem points
              </strong>
              A problem awards points only the first time your submission
              passes it.
            </li>
            <li>
              <strong className="block text-indigo-950">
                Verified tutoring points
              </strong>
              Tutoring logs award points only after a student or authorized
              reviewer verifies them.
            </li>
            <li>
              <strong className="block text-indigo-950">
                Timeframe
              </strong>
              The 7-day and 30-day views include awards earned within that
              period. All-time uses stored totals.
            </li>
          </ul>
        </aside>
      </section>
    </LeaderboardLayout>
  );
}

function LeaderboardLayout({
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

function LeaderboardFilters({
  role,
  timeframe,
}: {
  role?: LeaderboardRole;
  timeframe: LeaderboardTimeframe;
}) {
  return (
    <form
      method="get"
      className="my-8 grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-5 lg:max-w-2xl"
    >
      <div>
        <label
          htmlFor="role"
          className="block text-sm font-medium text-zinc-900"
        >
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue={role ?? ""}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="">All roles</option>
          <option value="STUDENT">Student</option>
          <option value="PEER_TUTOR">Peer tutor</option>
          <option value="LEAD_TUTOR">Lead tutor</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="timeframe"
          className="block text-sm font-medium text-zinc-900"
        >
          Timeframe
        </label>
        <select
          id="timeframe"
          name="timeframe"
          defaultValue={timeframe}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="all">All time</option>
          <option value="7d">Past 7 days</option>
          <option value="30d">Past 30 days</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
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
