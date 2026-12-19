"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type ForumProblemOption = {
  id: string;
  title: string;
  difficulty: string;
};

type CreatedForumPost = {
  id: string;
  nudges: string[];
};

export function ForumPostCreateForm({
  problems,
  selectedProblemId,
}: {
  problems: ForumProblemOption[];
  selectedProblemId?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [createdPost, setCreatedPost] = useState<CreatedForumPost>();

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);

    const formData = new FormData(event.currentTarget);
    const title = readFormValue(formData, "title")?.trim() ?? "";
    const content = readFormValue(formData, "content")?.trim() ?? "";
    const problemId = readFormValue(formData, "problemId");

    setPending(true);
    try {
      const response = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          ...(problemId ? { problemId } : {}),
        }),
      });

      if (!response.ok) {
        setError(await getResponseError(response));
        return;
      }

      const body: unknown = await response.json();
      if (!isCreatedForumPost(body)) {
        console.error("Forum post API returned an invalid success response");
        setError(
          "The post may have been created, but we could not confirm its link. Check the forum before trying again.",
        );
        return;
      }

      if (body.nudges.length > 0) {
        setCreatedPost({ id: body.id, nudges: body.nudges });
      } else {
        router.push(`/forum/${encodeURIComponent(body.id)}`);
      }
    } catch (reason) {
      console.error("Forum post creation request failed", reason);
      setError(
        "We could not confirm whether your post was created. Check the forum before trying again.",
      );
    } finally {
      setPending(false);
    }
  }

  if (createdPost) {
    return (
      <section
        role="status"
        aria-live="polite"
        className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6"
      >
        <p className="text-sm font-semibold text-indigo-800">
          Post created
        </p>
        <h2 className="mt-2 text-xl font-semibold text-indigo-950">
          A quick reminder before you share
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-indigo-900">
          {createdPost.nudges.map((nudge) => (
            <li key={nudge}>{nudge}</li>
          ))}
        </ul>
        <Link
          href={`/forum/${encodeURIComponent(createdPost.id)}`}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
        >
          Open your post
        </Link>
      </section>
    );
  }

  return (
    <form onSubmit={submitPost} className="space-y-7">
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-zinc-900"
        >
          Post title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={160}
          disabled={pending}
          placeholder="What are you working through?"
          aria-describedby="title-help"
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        />
        <p id="title-help" className="mt-2 text-sm text-zinc-500">
          Use a clear title (3–160 characters).
        </p>
      </div>

      <div>
        <label
          htmlFor="problemId"
          className="block text-sm font-medium text-zinc-900"
        >
          Related problem <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <select
          id="problemId"
          name="problemId"
          defaultValue={selectedProblemId ?? ""}
          disabled={pending}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        >
          <option value="">General discussion</option>
          {problems.map((problem) => (
            <option key={problem.id} value={problem.id}>
              {problem.title} · {formatDifficulty(problem.difficulty)}
            </option>
          ))}
        </select>
        <p className="mt-2 text-sm text-zinc-500">
          Link a coding problem if your question is about a specific challenge.
        </p>
      </div>

      <div>
        <label
          htmlFor="content"
          className="block text-sm font-medium text-zinc-900"
        >
          What would you like to share?
        </label>
        <textarea
          id="content"
          name="content"
          required
          minLength={10}
          maxLength={20_000}
          rows={10}
          disabled={pending}
          placeholder="Add context, what you have tried, and where you are stuck."
          aria-describedby="content-help"
          className="mt-2 w-full resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base leading-6 text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        />
        <p id="content-help" className="mt-2 text-sm text-zinc-500">
          Share enough detail for others to help (10–20,000 characters). Hints
          and explanations help everyone learn.
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/forum"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creating post…" : "Create post"}
        </button>
      </div>
    </form>
  );
}

function formatDifficulty(difficulty: string) {
  return difficulty.charAt(0) + difficulty.slice(1).toLowerCase();
}

function readFormValue(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function isCreatedForumPost(value: unknown): value is CreatedForumPost {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "nudges" in value &&
    Array.isArray(value.nudges) &&
    value.nudges.every((nudge) => typeof nudge === "string")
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
    console.error("Could not read forum post API error response", reason);
  }
  return `We could not create the post (HTTP ${response.status}). Check the details and try again.`;
}
