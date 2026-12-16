"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import type { AppRole } from "@/lib/auth/session";

type ForumPostForEdit = {
  id: string;
  title: string;
  content: string;
  author: {
    id: string;
  };
};

type ForumPostEditFormProps = {
  postId: string;
  currentUser: {
    id: string;
    role: AppRole;
  };
};

export function ForumPostEditForm({
  postId,
  currentUser,
}: ForumPostEditFormProps) {
  const router = useRouter();
  const [post, setPost] = useState<ForumPostForEdit>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [pendingAction, setPendingAction] = useState<
    "save" | "delete" | undefined
  >();
  const [reloadVersion, setReloadVersion] = useState(0);

  function reloadPost() {
    setLoading(true);
    setLoadError(undefined);
    setReloadVersion((version) => version + 1);
  }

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
        if (!isForumPostForEdit(body, postId)) {
          console.error("Forum detail API returned an invalid edit response");
          throw new Error(
            "The post details were incomplete. Please try again.",
          );
        }
        setPost(body);
        setTitle(body.title);
        setContent(body.content);
        setLoadError(undefined);
      } catch (reason) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Forum post edit load failed", reason);
        setLoadError(
          reason instanceof Error
            ? reason.message
            : "We could not load this post. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPost();
    return () => controller.abort();
  }, [postId, reloadVersion]);

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    const nextTitle = title.trim();
    const nextContent = content.trim();
    if (nextTitle.length < 3 || nextTitle.length > 160) {
      setFormError("Post titles must be 3-160 characters.");
      return;
    }
    if (nextContent.length < 10 || nextContent.length > 20_000) {
      setFormError("Post content must be 10-20,000 characters.");
      return;
    }

    setPendingAction("save");
    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: nextTitle, content: nextContent }),
        },
      );
      if (!response.ok) {
        setFormError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isSavedForumPost(body, postId)) {
        console.error("Forum post update API returned an invalid response");
        setFormError(
          "The update may have succeeded, but we could not confirm it. Reload the post before trying again.",
        );
        reloadPost();
        return;
      }
      router.replace(`/forum/${encodeURIComponent(postId)}`);
    } catch (reason) {
      console.error("Forum post update request failed", reason);
      setFormError(
        "We could not confirm whether your changes were saved. Reload the post before trying again.",
      );
      reloadPost();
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

    setFormError(undefined);
    setPendingAction("delete");
    try {
      const response = await fetch(
        `/api/forum/posts/${encodeURIComponent(postId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setFormError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isDeletedForumPost(body)) {
        console.error("Forum post deletion API returned an invalid response");
        setFormError(
          "The post may have been deleted, but we could not confirm it. Check the forum before trying again.",
        );
        return;
      }
      router.replace("/forum");
    } catch (reason) {
      console.error("Forum post deletion request failed", reason);
      setFormError(
        "We could not confirm whether the post was deleted. Check the forum before trying again.",
      );
      reloadPost();
    } finally {
      setPendingAction(undefined);
    }
  }

  if (!post && loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <div className="h-11 animate-pulse rounded-lg bg-zinc-200" />
        <div className="mt-6 h-64 animate-pulse rounded-xl bg-zinc-200" />
        <div className="mt-6 h-11 w-40 animate-pulse rounded-lg bg-zinc-200" />
      </div>
    );
  }

  if (!post) {
    const missing = loadError?.toLowerCase().includes("not found");
    return (
      <section
        role={missing ? "status" : "alert"}
        className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-zinc-950">
          {missing ? "Post not found" : "Could not load post"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {loadError ?? "The post may have been removed."}
        </p>
        {!missing ? (
          <button
            type="button"
            onClick={reloadPost}
            className="mt-4 min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Try again
          </button>
        ) : null}
        <Link
          href="/forum"
          className="ml-3 mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 hover:text-indigo-900"
        >
          Return to forum
        </Link>
      </section>
    );
  }

  if (!canManagePost(post.author.id, currentUser)) {
    return (
      <section
        role="status"
        className="rounded-xl border border-amber-200 bg-amber-50 p-5 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-amber-950">
          You cannot edit this post
        </h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          Only the post author, lead tutors, and administrators can edit or
          delete this discussion.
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

  return (
    <div>
      {loadError ? (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            We could not reload the latest post. The last loaded values are
            still shown.
          </span>
          <button
            type="button"
            onClick={reloadPost}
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

      <form onSubmit={savePost} className="space-y-6">
        <div>
          <label
            htmlFor="post-title"
            className="block text-sm font-medium text-zinc-900"
          >
            Post title
          </label>
          <input
            id="post-title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={160}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={pendingAction !== undefined}
            aria-describedby="post-title-help"
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
          />
          <p id="post-title-help" className="mt-2 text-sm text-zinc-500">
            Use a clear title (3-160 characters).
          </p>
        </div>

        <div>
          <label
            htmlFor="post-content"
            className="block text-sm font-medium text-zinc-900"
          >
            Post content
          </label>
          <textarea
            id="post-content"
            name="content"
            required
            minLength={10}
            maxLength={20_000}
            rows={10}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            disabled={pendingAction !== undefined}
            aria-describedby="post-content-help"
            className="mt-2 w-full resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base leading-6 text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
          />
          <p id="post-content-help" className="mt-2 text-sm text-zinc-500">
            Share enough context to help others understand (10-20,000
            characters).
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
            disabled={pendingAction !== undefined}
            className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pendingAction === "save" ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>

      <section className="mt-8 border-t border-zinc-200 pt-6">
        <h2 className="text-lg font-semibold text-zinc-950">Delete post</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          This permanently removes the post and all of its replies.
        </p>
        <button
          type="button"
          onClick={deletePost}
          disabled={pendingAction !== undefined}
          className="mt-4 min-h-11 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "delete" ? "Deleting..." : "Delete this post"}
        </button>
      </section>
    </div>
  );
}

function canManagePost(
  authorId: string,
  user: ForumPostEditFormProps["currentUser"],
) {
  return (
    user.id === authorId ||
    user.role === "LEAD_TUTOR" ||
    user.role === "ADMIN"
  );
}

function isForumPostForEdit(
  value: unknown,
  postId: string,
): value is ForumPostForEdit {
  return (
    isRecord(value) &&
    value.id === postId &&
    typeof value.title === "string" &&
    typeof value.content === "string" &&
    isRecord(value.author) &&
    typeof value.author.id === "string"
  );
}

function isSavedForumPost(
  value: unknown,
  postId: string,
): value is Pick<ForumPostForEdit, "id" | "title" | "content"> {
  return (
    isRecord(value) &&
    value.id === postId &&
    typeof value.title === "string" &&
    typeof value.content === "string"
  );
}

function isDeletedForumPost(value: unknown): value is { deleted: true } {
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
    console.error("Could not read forum post API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}
