"use client";

import { useState, type FormEvent } from "react";

type StudentOption = {
  id: string;
  name: string | null;
  email: string | null;
};

type ProblemOption = {
  id: string;
  title: string;
  difficulty: string;
};

type ContributionCreateFormProps = {
  currentUserId: string;
  students: StudentOption[];
  problems: ProblemOption[];
};

const manualStudentOption = "__manual_student_id__";

export function ContributionCreateForm({
  currentUserId,
  students,
  problems,
}: ContributionCreateFormProps) {
  const [studentChoice, setStudentChoice] = useState(
    students.length === 0 ? manualStudentOption : "",
  );
  const [manualStudentId, setManualStudentId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [downloadMonth, setDownloadMonth] = useState<string>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setSuccess(false);
    setDownloadMonth(undefined);

    const form = event.currentTarget;
    const studentId =
      studentChoice === manualStudentOption
        ? manualStudentId.trim()
        : studentChoice;

    if (!studentId) {
      setError("Select a student or enter their account ID.");
      return;
    }
    if (studentId === currentUserId) {
      setError("You cannot log tutoring assistance for yourself.");
      return;
    }

    const formData = new FormData(form);
    const problemId = String(formData.get("problemId") ?? "");
    const proof = String(formData.get("proof") ?? "").trim();
    const payload = {
      studentId,
      ...(problemId ? { problemId } : {}),
      sessionDate: String(formData.get("sessionDate") ?? ""),
      timeIn: String(formData.get("timeIn") ?? ""),
      timeOut: String(formData.get("timeOut") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      ...(proof ? { proof } : {}),
    };

    setPending(true);
    try {
      const response = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setError(await getErrorMessage(response));
        return;
      }

      form.reset();
      setStudentChoice(students.length === 0 ? manualStudentOption : "");
      setManualStudentId("");
      setDownloadMonth(payload.sessionDate.slice(0, 7));
      setSuccess(true);
    } catch (reason) {
      console.error("Contribution creation request failed", reason);
      setError("We could not submit the log. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="studentChoice"
            className="block text-sm font-medium text-zinc-900"
          >
            Assisted student
          </label>
          <select
            id="studentChoice"
            value={studentChoice}
            onChange={(event) => setStudentChoice(event.currentTarget.value)}
            disabled={pending}
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
          >
            <option value="" disabled>
              Choose a student
            </option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name ?? student.email ?? "Unnamed student"}
                {student.name && student.email ? ` · ${student.email}` : ""}
              </option>
            ))}
            <option value={manualStudentOption}>Enter student ID manually</option>
          </select>
          <p className="mt-2 text-sm text-zinc-500">
            Choose the student you assisted. You cannot select your own account.
          </p>
        </div>

        {studentChoice === manualStudentOption ? (
          <div>
            <label
              htmlFor="manualStudentId"
              className="block text-sm font-medium text-zinc-900"
            >
              Student account ID
            </label>
            <input
              id="manualStudentId"
              type="text"
              required
              value={manualStudentId}
              onChange={(event) =>
                setManualStudentId(event.currentTarget.value)
              }
              disabled={pending}
              placeholder="Paste the student's account ID"
              autoComplete="off"
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
          </div>
        ) : null}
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
          defaultValue=""
          disabled={pending}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        >
          <option value="">No linked problem</option>
          {problems.map((problem) => (
            <option key={problem.id} value={problem.id}>
              {problem.title} · {formatDifficulty(problem.difficulty)}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="space-y-3">
        <legend className="block text-sm font-medium text-zinc-900">
          Tutoring date and hours
        </legend>
        <p className="text-sm text-zinc-600">
          IDC hours may only be logged Monday to Friday, between 08:00 and
          17:00 South African time. HuDe calculates the duration from your
          start and end times.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sessionDate"
              className="block text-sm font-medium text-zinc-900"
            >
              Date
            </label>
            <input
              id="sessionDate"
              name="sessionDate"
              type="date"
              required
              disabled={pending}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
          </div>
          <div>
            <label
              htmlFor="timeIn"
              className="block text-sm font-medium text-zinc-900"
            >
              Time in
            </label>
            <input
              id="timeIn"
              name="timeIn"
              type="time"
              min="08:00"
              max="16:55"
              step={60}
              required
              disabled={pending}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
          </div>
          <div>
            <label
              htmlFor="timeOut"
              className="block text-sm font-medium text-zinc-900"
            >
              Time out
            </label>
            <input
              id="timeOut"
              name="timeOut"
              type="time"
              min="08:05"
              max="17:00"
              step={60}
              required
              disabled={pending}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
            />
          </div>
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="summary"
          className="block text-sm font-medium text-zinc-900"
        >
          What did you work on?
        </label>
        <textarea
          id="summary"
          name="summary"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          disabled={pending}
          placeholder="Describe the question, guidance, or concepts you covered."
          className="mt-2 w-full resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        />
        <p className="mt-2 text-sm text-zinc-500">
          Keep the summary clear and specific (10–5,000 characters).
        </p>
      </div>

      <div>
        <label
          htmlFor="proof"
          className="block text-sm font-medium text-zinc-900"
        >
          Proof <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <input
          id="proof"
          name="proof"
          type="text"
          maxLength={2000}
          disabled={pending}
          placeholder="Link or note that supports this log"
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
        />
        <p className="mt-2 text-sm text-zinc-500">
          Add a relevant link or brief note, if available.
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

      {success ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <p>
            Tutoring log saved. Send your official log sheet directly to your
            supervisor for IDC approval.
          </p>
          {downloadMonth ? (
            <a
              href={`/api/contributions/sheet?month=${encodeURIComponent(downloadMonth)}`}
              className="mt-2 inline-flex font-semibold underline underline-offset-2"
            >
              Download the updated monthly Word sheet
            </a>
          ) : null}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
      >
        {pending ? "Saving log…" : "Save tutoring log"}
      </button>
    </form>
  );
}

function formatDifficulty(difficulty: string) {
  return difficulty.charAt(0) + difficulty.slice(1).toLowerCase();
}

async function getErrorMessage(response: Response) {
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
    console.error("Could not read contribution API error response", reason);
  }
  return `We could not submit the log (HTTP ${response.status}). Check the details and try again.`;
}
