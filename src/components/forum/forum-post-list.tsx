"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

type ForumRole = "STUDENT" | "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";

type ForumAuthor = {
  id: string;
  name: string | null;
  role: ForumRole;
};

type ForumPost = {
  id: string;
  title: string;
  content: string;
  problemId: string | null;
  createdAt: string;
  author: ForumAuthor;
  replyCount: number;
};

type ForumProblem = {
  id: string;
  title: string;
  difficulty: string;
  archived: boolean;
};

type ForumPostListProps = {
  problems: ForumProblem[];
  fixedProblemId?: string;
};

type ForumFilters = {
  q?: string;
  problemId?: string;
};

export function ForumPostList({
  problems,
  fixedProblemId,
}: ForumPostListProps) {
  const [filters, setFilters] = useState<ForumFilters>({});
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const filtersForm = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const search = new URLSearchParams();
    if (filters.q) {
      search.set("q", filters.q);
    }
    const problemId = fixedProblemId ?? filters.problemId;
    if (problemId) {
      search.set("problemId", problemId);
    }

    async function loadPosts() {
      setLoading(true);
      setError(undefined);
      try {
        const query = search.toString();
        const response = await fetch(
          `/api/forum/posts${query ? `?${query}` : ""}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) {
          setError(await getResponseError(response));
          return;
        }

        const body: unknown = await response.json();
        if (!isForumPostList(body)) {
          throw new Error("The forum API returned an invalid response.");
        }
        setPosts(body);
      } catch (reason) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Forum posts could not be loaded", reason);
        setError("We could not load forum posts. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPosts();
    return () => controller.abort();
  }, [filters, fixedProblemId]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = readFormValue(data, "q")?.trim();
    const problemId = readFormValue(data, "problemId");
    setFilters({
      ...(query ? { q: query } : {}),
      ...(problemId ? { problemId } : {}),
    });
  }

  function clearFilters() {
    filtersForm.current?.reset();
    setFilters({});
  }

  return (
    <>
      {!fixedProblemId ? (
        <form
          ref={filtersForm}
          onSubmit={applyFilters}
          className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_minmax(14rem,0.6fr)_auto] sm:items-end sm:p-5"
        >
          <div>
            <label
              htmlFor="q"
              className="block text-sm font-medium text-zinc-900"
            >
              Search discussions
            </label>
            <input
              id="q"
              name="q"
              type="search"
              maxLength={160}
              defaultValue={filters.q ?? ""}
              placeholder="Search titles or post content"
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="problemId"
              className="block text-sm font-medium text-zinc-900"
            >
              Linked problem
            </label>
            <select
              id="problemId"
              name="problemId"
              defaultValue={filters.problemId ?? ""}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
            >
              <option value="">All discussions</option>
              {problems.map((problem) => (
                <option key={problem.id} value={problem.id}>
                  {problem.title}
                  {problem.archived ? " (archived)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 sm:justify-end">
            <button
              type="submit"
              className="min-h-11 flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 sm:flex-none"
            >
              Search
            </button>
            <button
              type="reset"
              onClick={clearFilters}
              className="min-h-11 flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:flex-none"
            >
              Clear
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div
            className="grid gap-4 lg:grid-cols-2"
            aria-busy="true"
            aria-label="Loading forum posts"
          >
            <div className="h-56 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
            <div className="h-56 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          </div>
        ) : error ? (
          <section
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm"
          >
            <h2 className="text-xl font-semibold text-zinc-950">
              Could not load discussions
            </h2>
            <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setFilters((current) => ({ ...current }))}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            >
              Try again
            </button>
          </section>
        ) : posts.length === 0 ? (
          <section className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">
              No discussions found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-600">
              {hasActiveFilters(filters)
                ? "Try another search or clear the filters to see all posts."
                : "Be the first to start a discussion in the community."}
            </p>
            {hasActiveFilters(filters) ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              >
                Clear filters
              </button>
            ) : null}
          </section>
        ) : (
          <>
            <p className="mb-4 text-sm text-zinc-600">
              {posts.length} {posts.length === 1 ? "discussion" : "discussions"}
            </p>
            <section
              aria-label="Forum discussions"
              className="grid gap-4 lg:grid-cols-2"
            >
              {posts.map((post) => (
                <ForumPostCard
                  key={post.id}
                  post={post}
                  problem={problems.find(
                    (problem) => problem.id === post.problemId,
                  )}
                />
              ))}
            </section>
          </>
        )}
      </div>
    </>
  );
}

function ForumPostCard({
  post,
  problem,
}: {
  post: ForumPost;
  problem?: ForumProblem;
}) {
  return (
    <Link
      href={`/forum/${encodeURIComponent(post.id)}`}
      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:p-6"
    >
      <article className="flex h-full flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="min-w-0 flex-1 break-words text-lg font-semibold text-zinc-950 group-hover:text-indigo-700 sm:text-xl">
            {post.title}
          </h2>
          <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {post.replyCount} {post.replyCount === 1 ? "reply" : "replies"}
          </span>
        </div>

        <p className="mt-3 line-clamp-4 whitespace-pre-line break-words text-sm leading-6 text-zinc-600">
          {post.content}
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-800">
              {post.author.name ?? "Unnamed user"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {formatRole(post.author.role)} · {formatDate(post.createdAt)}
            </p>
          </div>
          {problem ? (
            <span
              className={`max-w-full truncate rounded-full px-3 py-1 text-xs font-medium ${
                problem.archived
                  ? "bg-zinc-100 text-zinc-600"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {problem.title}
              {problem.archived ? " · Archived" : ""}
            </span>
          ) : post.problemId ? (
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
              Problem unavailable
            </span>
          ) : null}
        </div>
        <span className="mt-4 text-sm font-semibold text-indigo-600">
          Open discussion
        </span>
      </article>
    </Link>
  );
}

function formatRole(role: ForumRole) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function hasActiveFilters(filters: ForumFilters) {
  return Object.values(filters).some(Boolean);
}

function readFormValue(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function isForumPostList(value: unknown): value is ForumPost[] {
  return Array.isArray(value) && value.every(isForumPost);
}

function isForumPost(value: unknown): value is ForumPost {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "content" in value &&
    typeof value.content === "string" &&
    "problemId" in value &&
    (typeof value.problemId === "string" || value.problemId === null) &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "author" in value &&
    isForumAuthor(value.author) &&
    "replyCount" in value &&
    typeof value.replyCount === "number"
  );
}

function isForumAuthor(value: unknown): value is ForumAuthor {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    (typeof value.name === "string" || value.name === null) &&
    "role" in value &&
    isForumRole(value.role)
  );
}

function isForumRole(value: unknown): value is ForumRole {
  return (
    value === "STUDENT" ||
    value === "PEER_TUTOR" ||
    value === "LEAD_TUTOR" ||
    value === "ADMIN"
  );
}

async function getResponseError(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch (reason) {
    console.error("Could not read forum API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}
