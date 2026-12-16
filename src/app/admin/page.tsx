import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = {
  title: "User management | HuDe",
  description: "Find HuDe accounts and manage their roles.",
};

export const instant = false;

const userListLimit = 50;

type AdminPageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

export default async function AdminPage({
  searchParams,
}: AdminPageProps) {
  const currentUser = await getSessionUser();
  if (!currentUser) {
    redirect("/sign-in");
  }
  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const parsedSearch = parseSearchTerm(params.q);
  const query = parsedSearch.query;
  const accounts = parsedSearch.error
    ? []
    : await prisma.user.findMany({
        where: query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { email: { contains: query, mode: "insensitive" } },
              ],
            }
          : undefined,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: userListLimit + 1,
      });
  const hasMore = accounts.length > userListLimit;
  const visibleAccounts = accounts.slice(0, userListLimit);

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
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
            className="text-right text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            User management
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Find an account by name or email to review and update its role.
          </p>
        </section>

        <section className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="font-semibold text-indigo-950">
              Peer tutor applications
            </h2>
            <p className="mt-1 text-sm leading-6 text-indigo-900">
              Review student requests and approve eligible applicants.
            </p>
          </div>
          <Link
            href="/admin/tutor-applications"
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 sm:mt-0 sm:w-auto sm:shrink-0"
          >
            Review applications
          </Link>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
          <form
            action="/admin"
            method="get"
            role="search"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="min-w-0 flex-1">
              <label
                htmlFor="user-search"
                className="block text-sm font-medium text-zinc-900"
              >
                Search users
              </label>
              <input
                id="user-search"
                name="q"
                type="search"
                maxLength={100}
                defaultValue={query}
                placeholder="Name or email address"
                className="mt-2 min-h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
            <div className="flex flex-col gap-2 sm:mt-7 sm:flex-row">
              <button
                type="submit"
                className="min-h-12 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
              >
                Search
              </button>
              {query ? (
                <Link
                  href="/admin"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </form>
        </section>

        <section className="mt-8" aria-labelledby="accounts-heading">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="accounts-heading"
                className="text-xl font-semibold text-zinc-950"
              >
                {query ? "Search results" : "Recent accounts"}
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                {query
                  ? `Showing accounts matching “${query}”.`
                  : "The newest accounts are shown first."}
              </p>
            </div>
            {visibleAccounts.length > 0 ? (
              <p className="text-sm text-zinc-500">
                Showing {visibleAccounts.length}
                {hasMore ? ` of more than ${userListLimit}` : ""} accounts
              </p>
            ) : null}
          </div>

          {parsedSearch.error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
            >
              {parsedSearch.error}
            </p>
          ) : visibleAccounts.length === 0 ? (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-10 text-center"
            >
              <h3 className="text-base font-semibold text-zinc-900">
                {query ? "No matching users" : "No users found"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {query
                  ? "Try a different name or email address."
                  : "User accounts will appear here when they sign in."}
              </p>
            </div>
          ) : (
            <>
              <ul className="mt-5 space-y-3">
                {visibleAccounts.map((account) => (
                  <li
                    key={account.id}
                    className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-zinc-950">
                        {account.name ?? "Unnamed user"}
                      </h3>
                      <p className="mt-1 break-all text-sm text-zinc-600">
                        {account.email ?? "No email address"}
                      </p>
                      <p className="mt-2 text-xs text-zinc-500">
                        Joined{" "}
                        <time dateTime={account.createdAt.toISOString()}>
                          {formatDate(account.createdAt)}
                        </time>
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:shrink-0 sm:items-end">
                      <span className="w-fit rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                        {formatRole(account.role)}
                      </span>
                      <Link
                        href={`/admin/users/${encodeURIComponent(account.id)}/role`}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                      >
                        Manage role
                        <span className="sr-only">
                          {" "}
                          for {account.name ?? account.email ?? "user"}
                        </span>
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              {hasMore ? (
                <p className="mt-4 rounded-lg bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-600">
                  Showing the first {userListLimit} accounts. Search by name
                  or email to narrow the results.
                </p>
              ) : null}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function parseSearchTerm(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return {
      query: "",
      error: "Please search using a single name or email address.",
    };
  }

  const query = value?.trim() ?? "";
  if (query.length > 100) {
    return {
      query: "",
      error: "Search terms must be 100 characters or fewer.",
    };
  }
  return { query };
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
