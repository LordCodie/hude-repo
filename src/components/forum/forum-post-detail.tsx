"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import type { AppRole } from "@/lib/auth/session";

type ForumAuthor = {
  id: string;
  name: string | null;
  role: AppRole;
};

type ForumProblem = {
  id: string;
  title: string;
  difficulty: string;
};

type ForumReply = {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: ForumAuthor;
  nudges: string[];
};

type ForumPost = {
  id: string;
  title: string;
  content: string;
  problemId: string | null;
  problem: ForumProblem | null;
  createdAt: string;
  updatedAt: string;
  author: ForumAuthor;
  nudges: string[];
  replies: ForumReply[];
};

type CurrentUser = {
  id: string;
  name: string | null | undefined;
  role: AppRole;
};

type ForumPostDetailProps = {
  postId: string;
  currentUser: CurrentUser | null;
};

export function ForumPostDetail({
  postId,
  currentUser,
}: ForumPostDetailProps) {
  const router = useRouter();
  const [post, setPost] = useState<ForumPost>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [replyContent, setReplyContent] = useState("");
  const [pendingAction, setPendingAction] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [actionNotice, setActionNotice] = useState<string>();

  const refreshPost = useCallback(() => {
    setLoading(true);
    setLoadError(undefined);
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPost() {
      try {
        const response = await fetch(
          `/api/forum/posts/${encodeURIComponent(postId)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(await getResponseError(response));
        }

        const body: unknown = await response.json();
        if (!isForumPost(body)) {
          console.error("Forum detail API returned an invalid success response");
          throw new Error(
            "The discussion response was incomplete. Please try again.",
          );
        }
        setPost(body);
        setLoadError(undefined);
      } catch (reason) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Forum detail request failed", reason);
        setLoadError(
          reason instanceof Error
            ? reason.message
            : "We could not load this discussion. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPost();
    return () => controller.abort();
  }, [postId, refreshVersion]);

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser) {
      return;
    }
    setActionError(undefined);
    setActionNotice(undefined);
    setPendingAction("new-reply");

    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: replyContent.trim() }),
        },
      );
      if (!response.ok) {
        setActionError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isCreatedForumReply(body)) {
        console.error("Forum reply API returned an invalid success response");
        setActionError(
          "Your reply may have been added, but we could not confirm it. Refresh the discussion before trying again.",
        );
        refreshPost();
        return;
      }

      setPost((current) =>
        current
          ? {
              ...current,
              replies: [
                ...current.replies,
                { ...body, updatedAt: body.createdAt },
              ],
            }
          : current,
      );
      setReplyContent("");
      setActionNotice("Your reply was added.");
      refreshPost();
    } catch (reason) {
      console.error("Forum reply request failed", reason);
      setActionError(
        "We could not confirm whether your reply was added. Refresh the discussion before trying again.",
      );
      refreshPost();
    } finally {
      setPendingAction(undefined);
    }
  }

  async function deletePost() {
    if (
      !window.confirm(
        "Delete this post and its replies? This action cannot be undone.",
      )
    ) {
      return;
    }
    setActionError(undefined);
    setPendingAction("post");

    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setActionError(await getResponseError(response));
        return;
      }
      router.push("/forum");
    } catch (reason) {
      console.error("Forum post deletion request failed", reason);
      setActionError(
        "We could not confirm whether your post was deleted. Refresh the discussion before trying again.",
      );
      refreshPost();
    } finally {
      setPendingAction(undefined);
    }
  }

  async function deleteReply(replyId: string) {
    if (!window.confirm("Delete this reply? This action cannot be undone.")) {
      return;
    }
    setActionError(undefined);
    setActionNotice(undefined);
    setPendingAction(`reply:${replyId}`);

    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}/replies/${encodeURIComponent(replyId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setActionError(await getResponseError(response));
        return;
      }
      setPost((current) =>
        current
          ? {
              ...current,
              replies: current.replies.filter(
                (reply) => reply.id !== replyId,
              ),
            }
          : current,
      );
      setActionNotice("The reply was deleted.");
      refreshPost();
    } catch (reason) {
      console.error("Forum reply deletion request failed", reason);
      setActionError(
        "We could not confirm whether the reply was deleted. Refresh the discussion before trying again.",
      );
      refreshPost();
    } finally {
      setPendingAction(undefined);
    }
  }

  if (!post && loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="mt-8 h-10 w-40 animate-pulse rounded bg-zinc-200" />
        <div className="mt-5 h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      </div>
    );
  }

  if (!post) {
    const notFound = loadError?.toLowerCase().includes("not found");
    return (
      <section
        role={notFound ? "status" : "alert"}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h1 className="text-2xl font-semibold text-zinc-950">
          {notFound ? "Discussion not found" : "Could not load discussion"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          {loadError ?? "This discussion may have been removed."}
        </p>
        {!notFound ? (
          <button
            type="button"
            onClick={refreshPost}
            className="mt-5 min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Try again
          </button>
        ) : null}
        <Link
          href="/forum"
          className="ml-3 mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          Return to forum
        </Link>
      </section>
    );
  }

  const canManagePost = canManage(post.author.id, currentUser);

  return (
    <div>
      {actionError ? (
        <p
          role="alert"
          aria-live="polite"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {actionError}
        </p>
      ) : null}
      {actionNotice ? (
        <p
          role="status"
          aria-live="polite"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {actionNotice}
        </p>
      ) : null}
      {loadError ? (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            We could not refresh the latest discussion. The last loaded content
            is still shown.
          </span>
          <button
            type="button"
            onClick={refreshPost}
            className="min-h-9 shrink-0 rounded-lg border border-amber-300 px-3 py-1.5 font-semibold hover:bg-amber-100"
          >
            Try again
          </button>
        </div>
      ) : null}

      <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-indigo-600">
              Community discussion
            </p>
            <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              {post.title}
            </h1>
          </div>
          {canManagePost ? (
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href={`/forum/${encodeURIComponent(post.id)}/edit`}
                className="inline-flex min-h-10 items-center rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Edit post
              </Link>
              <button
                type="button"
                onClick={deletePost}
                disabled={pendingAction !== undefined}
                className="min-h-10 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                {pendingAction === "post" ? "Deleting..." : "Delete"}
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
          <span className="font-medium text-zinc-700">
            {authorName(post.author)}
          </span>
          <span>{formatRole(post.author.role)}</span>
          <span aria-hidden="true">|</span>
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
          {post.updatedAt !== post.createdAt ? (
            <span className="text-xs">(edited)</span>
          ) : null}
        </div>

        {post.problem ? (
          <Link
            href={`/problems/${encodeURIComponent(post.problem.id)}`}
            className="mt-5 inline-flex min-h-9 items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <span className="text-xs font-medium text-indigo-600">
              Problem:
            </span>
            {post.problem.title}
            <span className="text-xs font-medium text-indigo-600">
              {formatDifficulty(post.problem.difficulty)}
            </span>
          </Link>
        ) : null}

        <p className="mt-6 whitespace-pre-wrap break-words text-base leading-7 text-zinc-700">
          {post.content}
        </p>
        <NudgeList nudges={post.nudges} />
      </article>

      <section
        aria-labelledby="replies-heading"
        className="mt-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              Keep learning together
            </p>
            <h2
              id="replies-heading"
              className="mt-1 text-2xl font-semibold tracking-tight"
            >
              Replies <span className="text-zinc-500">({post.replies.length})</span>
            </h2>
          </div>
          {loading ? (
            <span className="text-sm text-zinc-500" aria-live="polite">
              Refreshing...
            </span>
          ) : null}
        </div>

        {post.replies.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm leading-6 text-zinc-600">
            No replies yet. Share a question, explanation, or encouraging hint
            to start the conversation.
          </p>
        ) : (
          <ol className="mt-5 space-y-4">
            {post.replies.map((reply, index) => {
              const canManageReply = canManage(reply.author.id, currentUser);
              return (
                <li
                  key={reply.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-semibold text-zinc-900">
                        {authorName(reply.author)}
                      </span>
                      <span className="text-zinc-500">
                        {formatRole(reply.author.role)}
                      </span>
                      <span className="text-zinc-400" aria-hidden="true">
                        |
                      </span>
                      <time
                        className="text-zinc-500"
                        dateTime={reply.createdAt}
                      >
                        {formatDate(reply.createdAt)}
                      </time>
                      <span className="text-xs text-zinc-400">
                        Reply {index + 1}
                      </span>
                    </div>
                    {canManageReply ? (
                      <div className="flex shrink-0 gap-2">
                        <Link
                          href={`/forum/${encodeURIComponent(postId)}/replies/${encodeURIComponent(reply.id)}/edit`}
                          className="inline-flex min-h-9 items-center rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteReply(reply.id)}
                          disabled={pendingAction !== undefined}
                          className="min-h-9 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          {pendingAction === `reply:${reply.id}`
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-700">
                    {reply.content}
                  </p>
                  <NudgeList nudges={reply.nudges} />
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold">Add a reply</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Share what you tried, offer a guiding hint, or ask a follow-up
          question. Try not to post a complete solution.
        </p>
        {currentUser ? (
          <form onSubmit={submitReply} className="mt-5 space-y-4">
            <label
              htmlFor="reply-content"
              className="block text-sm font-medium text-zinc-900"
            >
              Your reply
            </label>
            <textarea
              id="reply-content"
              name="content"
              required
              minLength={10}
              maxLength={20_000}
              rows={5}
              value={replyContent}
              onChange={(event) => setReplyContent(event.target.value)}
              disabled={pendingAction !== undefined}
              placeholder="Add a helpful explanation or a hint to guide the discussion."
              className="w-full resize-y rounded-xl border border-zinc-300 px-4 py-3 text-base leading-6 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-zinc-500">
                Replies must be 10-20,000 characters.
              </p>
              <button
                type="submit"
                disabled={
                  pendingAction !== undefined || replyContent.trim().length < 10
                }
                className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pendingAction === "new-reply"
                  ? "Posting reply..."
                  : "Post reply"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <p className="text-sm leading-6 text-indigo-950">
              Sign in to join the discussion and reply.
            </p>
            <Link
              href="/sign-in"
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 sm:mt-0"
            >
              Sign in to reply
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

function NudgeList({ nudges }: { nudges: string[] }) {
  if (nudges.length === 0) {
    return null;
  }
  return (
    <aside className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-950">
        A learning-focused reminder
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-amber-900">
        {nudges.map((nudge) => (
          <li key={nudge}>{nudge}</li>
        ))}
      </ul>
    </aside>
  );
}

function canManage(authorId: string, user: CurrentUser | null) {
  return Boolean(
    user &&
      (user.id === authorId ||
        user.role === "LEAD_TUTOR" ||
        user.role === "ADMIN"),
  );
}

function authorName(author: ForumAuthor) {
  return author.name?.trim() || "HuDe member";
}

function formatRole(role: AppRole) {
  switch (role) {
    case "PEER_TUTOR":
      return "Peer tutor";
    case "LEAD_TUTOR":
      return "Lead tutor";
    case "ADMIN":
      return "Administrator";
    default:
      return "Student";
  }
}

function formatDifficulty(difficulty: string) {
  return difficulty.charAt(0) + difficulty.slice(1).toLowerCase();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function isAppRole(value: unknown): value is AppRole {
  return (
    value === "STUDENT" ||
    value === "PEER_TUTOR" ||
    value === "LEAD_TUTOR" ||
    value === "ADMIN"
  );
}

function isForumAuthor(value: unknown): value is ForumAuthor {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (typeof value.name === "string" || value.name === null) &&
    isAppRole(value.role)
  );
}

function isNudgeList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((nudge) => typeof nudge === "string")
  );
}

function isForumReply(value: unknown): value is ForumReply {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.content === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    isForumAuthor(value.author) &&
    isNudgeList(value.nudges)
  );
}

function isForumPost(value: unknown): value is ForumPost {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.content === "string" &&
    (typeof value.problemId === "string" || value.problemId === null) &&
    (value.problem === null ||
      (isRecord(value.problem) &&
        typeof value.problem.id === "string" &&
        typeof value.problem.title === "string" &&
        typeof value.problem.difficulty === "string")) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    isForumAuthor(value.author) &&
    isNudgeList(value.nudges) &&
    Array.isArray(value.replies) &&
    value.replies.every(isForumReply)
  );
}

function isCreatedForumReply(
  value: unknown,
): value is Omit<ForumReply, "updatedAt"> {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.content === "string" &&
    typeof value.createdAt === "string" &&
    isForumAuthor(value.author) &&
    isNudgeList(value.nudges)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function getResponseError(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      isRecord(body) &&
      typeof body.error === "string" &&
      body.error.length > 0
    ) {
      return body.error;
    }
  } catch (reason) {
    console.error("Could not read forum API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}
