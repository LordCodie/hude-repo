"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import type { AppRole } from "@/lib/auth/session";

type ForumReplyForEdit = {
  id: string;
  content: string;
  author: {
    id: string;
  };
};

type ForumReplyEditFormProps = {
  postId: string;
  replyId: string;
  currentUser: {
    id: string;
    role: AppRole;
  };
};

export function ForumReplyEditForm({
  postId,
  replyId,
  currentUser,
}: ForumReplyEditFormProps) {
  const router = useRouter();
  const [reply, setReply] = useState<ForumReplyForEdit>();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [pendingAction, setPendingAction] = useState<
    "save" | "delete" | undefined
  >();
  const [reloadVersion, setReloadVersion] = useState(0);

  function reloadReply() {
    setLoading(true);
    setLoadError(undefined);
    setReloadVersion((version) => version + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadReply() {
      try {
        const response = await fetch(
          `/api/forum/posts/${encodeURIComponent(postId)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(await getResponseError(response));
        }

        const body: unknown = await response.json();
        const loadedReply = findForumReply(body, postId, replyId);
        if (!loadedReply) {
          throw new Error("Reply not found");
        }
        setReply(loadedReply);
        setContent(loadedReply.content);
        setLoadError(undefined);
      } catch (reason) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Forum reply edit load failed", reason);
        setLoadError(
          reason instanceof Error
            ? reason.message
            : "We could not load this reply. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadReply();
    return () => controller.abort();
  }, [postId, replyId, reloadVersion]);

  async function saveReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    const nextContent = content.trim();
    if (nextContent.length < 10 || nextContent.length > 20_000) {
      setFormError("Replies must be 10-20,000 characters.");
      return;
    }

    setPendingAction("save");
    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}/replies/${encodeURIComponent(replyId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: nextContent }),
        },
      );
      if (!response.ok) {
        setFormError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isSavedForumReply(body, replyId)) {
        console.error("Forum reply update API returned an invalid response");
        setFormError(
          "The update may have succeeded, but we could not confirm it. Reload the discussion before trying again.",
        );
        reloadReply();
        return;
      }
      router.replace(`/forum/${encodeURIComponent(postId)}`);
    } catch (reason) {
      console.error("Forum reply update request failed", reason);
      setFormError(
        "We could not confirm whether your changes were saved. Reload the discussion before trying again.",
      );
      reloadReply();
    } finally {
      setPendingAction(undefined);
    }
  }

  async function deleteReply() {
    if (!window.confirm("Delete this reply? This action cannot be undone.")) {
      return;
    }

    setFormError(undefined);
    setPendingAction("delete");
    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}/replies/${encodeURIComponent(replyId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setFormError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isDeletedForumReply(body)) {
        console.error("Forum reply deletion API returned an invalid response");
        setFormError(
          "The reply may have been deleted, but we could not confirm it. Check the discussion before trying again.",
        );
        return;
      }
      router.replace(`/forum/${encodeURIComponent(postId)}`);
    } catch (reason) {
      console.error("Forum reply deletion request failed", reason);
      setFormError(
        "We could not confirm whether the reply was deleted. Check the discussion before trying again.",
      );
      reloadReply();
    } finally {
      setPendingAction(undefined);
    }
  }

  if (!reply && loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <div className="h-48 animate-pulse rounded-xl bg-zinc-200" />
        <div className="mt-6 h-11 w-40 animate-pulse rounded-lg bg-zinc-200" />
      </div>
    );
  }

  if (!reply) {
    const missing = loadError?.toLowerCase().includes("not found");
    return (
      <section
        role={missing ? "status" : "alert"}
        className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-zinc-950">
          {missing ? "Reply not found" : "Could not load reply"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {loadError ?? "This reply may have been removed."}
        </p>
        {!missing ? (
          <button
            type="button"
            onClick={reloadReply}
            className="mt-4 min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Try again
          </button>
        ) : null}
        <Link
          href={`/forum/${encodeURIComponent(postId)}`}
          className="ml-3 mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          Return to discussion
        </Link>
      </section>
    );
  }

  if (!canManageReply(reply.author.id, currentUser)) {
    return (
      <section
        role="status"
        className="rounded-xl border border-amber-200 bg-amber-50 p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-amber-950">
          You cannot edit this reply
        </h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          Only the reply author, lead tutors, and administrators can edit or
          delete this reply.
        </p>
        <Link
          href={`/forum/${encodeURIComponent(postId)}`}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-100"
        >
          Back to discussion
        </Link>
      </section>
    );
  }

  const actionDisabled = pendingAction !== undefined || loading;

  return (
    <div>
      {loadError ? (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            We could not reload the latest reply. The last loaded content is
            still shown.
          </span>
          <button
            type="button"
            onClick={reloadReply}
            className="min-h-9 shrink-0 rounded-lg border border-amber-300 px-3 py-1.5 font-semibold hover:bg-amber-100"
          >
            Try again
          </button>
        </div>
      ) : null}
      {formError ? (
        <p
          role="alert"
          aria-live="polite"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          {formError}
        </p>
      ) : null}

      <form onSubmit={saveReply} className="space-y-5">
        <div>
          <label
            htmlFor="reply-content"
            className="block text-sm font-medium text-zinc-900"
          >
            Reply content
          </label>
          <textarea
            id="reply-content"
            name="content"
            required
            minLength={10}
            maxLength={20_000}
            rows={8}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            disabled={actionDisabled}
            aria-describedby="reply-content-help"
            className="mt-2 w-full resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base leading-6 text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
          />
          <p id="reply-content-help" className="mt-2 text-sm text-zinc-500">
            Replies must be 10-20,000 characters. Helpful hints and explanations
            keep the discussion focused on learning.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/forum/${encodeURIComponent(postId)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={actionDisabled}
            className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pendingAction === "save" ? "Saving..." : "Save reply"}
          </button>
        </div>
      </form>

      <section className="mt-8 border-t border-zinc-200 pt-6">
        <h2 className="text-lg font-semibold text-zinc-950">Delete reply</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          This permanently removes your reply from the discussion.
        </p>
        <button
          type="button"
          onClick={deleteReply}
          disabled={actionDisabled}
          className="mt-4 min-h-11 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "delete" ? "Deleting..." : "Delete this reply"}
        </button>
      </section>
    </div>
  );
}

function canManageReply(
  authorId: string,
  user: ForumReplyEditFormProps["currentUser"],
) {
  return (
    user.id === authorId ||
    user.role === "LEAD_TUTOR" ||
    user.role === "ADMIN"
  );
}

function findForumReply(
  value: unknown,
  postId: string,
  replyId: string,
): ForumReplyForEdit | undefined {
  if (
    !isRecord(value) ||
    value.id !== postId ||
    !Array.isArray(value.replies)
  ) {
    return undefined;
  }
  const reply = value.replies.find(
    (item) => isRecord(item) && item.id === replyId,
  );
  return isForumReplyForEdit(reply, replyId) ? reply : undefined;
}

function isForumReplyForEdit(
  value: unknown,
  replyId: string,
): value is ForumReplyForEdit {
  return (
    isRecord(value) &&
    value.id === replyId &&
    typeof value.content === "string" &&
    isRecord(value.author) &&
    typeof value.author.id === "string"
  );
}

function isSavedForumReply(
  value: unknown,
  replyId: string,
): value is Pick<ForumReplyForEdit, "id" | "content"> {
  return (
    isRecord(value) &&
    value.id === replyId &&
    typeof value.content === "string"
  );
}

function isDeletedForumReply(value: unknown): value is { deleted: true } {
  return isRecord(value) && value.deleted === true;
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
    console.error("Could not read forum reply API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}
