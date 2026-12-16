"use client";

import { useState, type FormEvent } from "react";

export function TutorApplicationForm() {
  const [statement, setStatement] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);

    if (pending || submitted) {
      return;
    }
    if (!confirming) {
      setConfirming(true);
      return;
    }
    void submitApplication();
  }

  async function submitApplication() {
    setPending(true);
    try {
      const response = await fetch("/api/tutor-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statement }),
      });
      if (!response.ok) {
        setError(await getResponseError(response));
        setConfirming(false);
        return;
      }

      const body: unknown = await response.json();
      if (!isPendingApplication(body)) {
        console.error("Tutor application API returned an invalid response");
        setError(
          "We could not confirm whether your application was received. Reload this page before trying again.",
        );
        setConfirming(false);
        return;
      }
      setSubmitted(true);
      setConfirming(false);
    } catch (reason) {
      console.error("Tutor application request failed", reason);
      setError(
        "We could not confirm whether your application was received. Reload this page before trying again.",
      );
      setConfirming(false);
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
      >
        Your application has been submitted. An administrator will review it
        before any role change is made.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          {error}
        </p>
      ) : null}

      <div>
        <label
          htmlFor="application-statement"
          className="block text-sm font-medium text-zinc-900"
        >
          Why would you like to become a peer tutor?
        </label>
        <textarea
          id="application-statement"
          name="statement"
          required
          minLength={30}
          maxLength={2000}
          rows={7}
          value={statement}
          onChange={(event) => {
            setStatement(event.target.value);
            setConfirming(false);
            setError(undefined);
          }}
          disabled={pending || confirming}
          placeholder="Tell us about your experience, the topics you can help with, and how you would support other students."
          className="mt-2 w-full resize-y rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base leading-6 text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Write at least 30 characters. {statement.length}/2000
        </p>
      </div>

      {confirming ? (
        <div
          role="status"
          className="rounded-xl border border-indigo-200 bg-indigo-50 p-4"
        >
          <h2 className="font-semibold text-indigo-950">
            Submit your application?
          </h2>
          <p className="mt-1 text-sm leading-6 text-indigo-900">
            An administrator will review your statement. You will remain a
            student unless the application is approved.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Edit application
          </button>
        ) : null}
        <button
          type="submit"
          disabled={pending || statement.trim().length < 30}
          className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Submitting application..."
            : confirming
              ? "Confirm submission"
              : "Review application"}
        </button>
      </div>
    </form>
  );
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
    console.error("Could not read tutor application API error", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}

function isPendingApplication(
  value: unknown,
): value is { id: string; status: "PENDING" } {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.status === "PENDING"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
