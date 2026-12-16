"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type TutorApplicationReviewCardProps = {
  application: {
    id: string;
    applicantName: string | null;
    applicantEmail: string | null;
    statement: string;
    createdAt: string;
  };
};

type Decision = "APPROVED" | "REJECTED";

export function TutorApplicationReviewCard({
  application,
}: TutorApplicationReviewCardProps) {
  const router = useRouter();
  const [decision, setDecision] = useState<Decision>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();

  async function reviewApplication(status: Decision) {
    setPending(true);
    setError(undefined);
    setSuccess(undefined);
    try {
      const response = await fetch(
        `/api/admin/tutor-applications/${encodeURIComponent(application.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      if (!response.ok) {
        setError(await getResponseError(response));
        setDecision(undefined);
        return;
      }

      const body: unknown = await response.json();
      if (!isReviewResponse(body, application.id, status)) {
        console.error("Tutor application review API returned an invalid response");
        setError(
          "We could not confirm whether the decision was saved. Reload the page before trying again.",
        );
        setDecision(undefined);
        return;
      }
      setSuccess(
        status === "APPROVED"
          ? "Application approved. The student is now a peer tutor and has been signed out of existing sessions."
          : "Application rejected. The student may apply again.",
      );
      setDecision(undefined);
      router.refresh();
    } catch (reason) {
      console.error("Tutor application review request failed", reason);
      setError(
        "We could not confirm whether the decision was saved. Reload the page before trying again.",
      );
      setDecision(undefined);
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="break-words text-lg font-semibold text-zinc-950">
            {application.applicantName ?? "Unnamed student"}
          </h2>
          <p className="mt-1 break-all text-sm text-zinc-600">
            {application.applicantEmail ?? "No email address"}
          </p>
          <p className="mt-2 text-xs text-zinc-500">
            Applied{" "}
            <time dateTime={application.createdAt}>
              {formatDate(new Date(application.createdAt))}
            </time>
          </p>
        </div>

        <div className="rounded-xl bg-zinc-50 p-4">
          <h3 className="text-sm font-semibold text-zinc-900">
            Applicant statement
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-zinc-700">
            {application.statement}
          </p>
        </div>

        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        {success ? (
          <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </p>
        ) : null}

        {decision ? (
          <div
            role="status"
            className="rounded-xl border border-indigo-200 bg-indigo-50 p-4"
          >
            <h3 className="font-semibold text-indigo-950">
              Confirm {decision === "APPROVED" ? "approval" : "rejection"}
            </h3>
            <p className="mt-1 text-sm leading-6 text-indigo-900">
              {decision === "APPROVED"
                ? "This will assign the peer tutor role and sign out the student’s existing sessions."
                : "The student will remain a student and may submit another application."}
            </p>
            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDecision(undefined)}
                disabled={pending}
                className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void reviewApplication(decision)}
                disabled={pending}
                className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending
                  ? "Saving decision..."
                  : `Confirm ${decision === "APPROVED" ? "approval" : "rejection"}`}
              </button>
            </div>
          </div>
        ) : null}

        {!decision && !success ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setDecision("REJECTED")}
              disabled={pending}
              className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => setDecision("APPROVED")}
              disabled={pending}
              className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Approve as peer tutor
            </button>
          </div>
        ) : null}
      </div>
    </li>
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
    console.error("Could not read tutor application review error", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}

function isReviewResponse(
  value: unknown,
  applicationId: string,
  status: Decision,
): boolean {
  return (
    isRecord(value) &&
    value.id === applicationId &&
    value.status === status
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
