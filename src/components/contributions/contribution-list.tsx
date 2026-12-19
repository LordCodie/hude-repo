"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

type AppRole = "STUDENT" | "PEER_TUTOR" | "LEAD_TUTOR" | "ADMIN";

type ContributionLog = {
  id: string;
  tutorId: string;
  studentId: string;
  problemId: string | null;
  sessionDate: string | null;
  timeIn: string | null;
  timeOut: string | null;
  durationMinutes: number;
  summary: string;
  proof: string | null;
  createdAt: string;
};

type PersonOption = {
  id: string;
  name: string | null;
  email: string | null;
};

type ProblemOption = {
  id: string;
  title: string;
  difficulty: string;
  archived: boolean;
};

type ContributionFilters = {
  tutorId?: string;
  studentId?: string;
  problemId?: string;
};

type ContributionListProps = {
  currentUserId: string;
  role: AppRole;
  students: PersonOption[];
  tutors: PersonOption[];
  problems: ProblemOption[];
};

export function ContributionList({
  currentUserId,
  role,
  students,
  tutors,
  problems,
}: ContributionListProps) {
  const [filters, setFilters] = useState<ContributionFilters>({});
  const [logs, setLogs] = useState<ContributionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [reloadVersion, setReloadVersion] = useState(0);
  const filtersForm = useRef<HTMLFormElement>(null);

  const canViewAllLogs = role === "LEAD_TUTOR" || role === "ADMIN";

  useEffect(() => {
    const controller = new AbortController();
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        search.set(key, value);
      }
    }

    async function loadLogs() {
      setLoading(true);
      setError(undefined);
      try {
        const query = search.toString();
        const response = await fetch(
          `/api/contributions${query ? `?${query}` : ""}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) {
          setError(await getResponseError(response));
          return;
        }

        const body: unknown = await response.json();
        if (!isContributionLogList(body)) {
          throw new Error("The contribution API returned an invalid response.");
        }
        setLogs(body);
      } catch (reason) {
        if (controller.signal.aborted) {
          return;
        }
        console.error("Contribution logs could not be loaded", reason);
        setError("We could not load contribution logs. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadLogs();
    return () => controller.abort();
  }, [filters, reloadVersion]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const tutorId = readFilterValue(data, "tutorId");
    const studentId = readFilterValue(data, "studentId");
    const problemId = readFilterValue(data, "problemId");
    setFilters({
      ...(tutorId ? { tutorId } : {}),
      ...(studentId ? { studentId } : {}),
      ...(problemId ? { problemId } : {}),
    });
  }

  function clearFilters(form: HTMLFormElement | null) {
    form?.reset();
    setFilters({});
  }

  return (
    <>
      <form
        ref={filtersForm}
        onSubmit={applyFilters}
        className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
      >
        {canViewAllLogs || role === "STUDENT" ? (
          <FilterSelect
            id="tutorId"
            label="Tutor"
            options={tutors}
            placeholder="Any tutor"
          />
        ) : null}
        {canViewAllLogs || role === "PEER_TUTOR" ? (
          <FilterSelect
            id="studentId"
            label="Student"
            options={students}
            placeholder="Any student"
          />
        ) : null}
        <div>
          <label
            htmlFor="problemId"
            className="block text-sm font-medium text-zinc-900"
          >
            Problem
          </label>
          <select
            id="problemId"
            name="problemId"
            defaultValue=""
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">Any problem</option>
            {problems.map((problem) => (
              <option key={problem.id} value={problem.id}>
                {problem.title} · {formatDifficulty(problem.difficulty)}
                {problem.archived ? " (archived)" : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Apply filters
          </button>
          <button
            type="reset"
            onClick={(event) => clearFilters(event.currentTarget.form)}
            className="min-h-11 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Clear filters
          </button>
        </div>
      </form>

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div
            className="grid gap-4 lg:grid-cols-2"
            aria-busy="true"
            aria-label="Loading contribution logs"
          >
            <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
            <div className="h-64 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
          </div>
        ) : error ? (
          <section
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm"
          >
            <h2 className="text-xl font-semibold text-zinc-950">
              Could not load logs
            </h2>
            <p className="mt-2 text-sm leading-6 text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setReloadVersion((version) => version + 1)}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            >
              Try again
            </button>
          </section>
        ) : logs.length === 0 ? (
          <section className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-indigo-50 text-xl text-indigo-600">
              ✓
            </div>
            <h2 className="mt-4 text-xl font-semibold text-zinc-950">
              No contribution logs found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-600">
              {hasActiveFilters(filters)
                ? "Try clearing or adjusting your filters."
                : role === "STUDENT"
                  ? "Tutoring logs submitted for you will appear here."
                  : "Tutoring logs you create will appear here."}
            </p>
            {hasActiveFilters(filters) ? (
              <button
                type="button"
                onClick={() => clearFilters(filtersForm.current)}
                className="mt-5 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              >
                Clear filters
              </button>
            ) : null}
          </section>
        ) : (
          <section
            aria-label="Contribution logs"
            className="grid gap-4 lg:grid-cols-2"
          >
            {logs.map((log) => (
              <ContributionCard
                key={log.id}
                log={log}
                currentUserId={currentUserId}
                students={students}
                tutors={tutors}
                problems={problems}
              />
            ))}
          </section>
        )}
      </div>
    </>
  );
}

function ContributionCard({
  log,
  currentUserId,
  students,
  tutors,
  problems,
}: {
  log: ContributionLog;
  currentUserId: string;
  students: PersonOption[];
  tutors: PersonOption[];
  problems: ProblemOption[];
}) {
  const problem = problems.find(({ id }) => id === log.problemId);
  const proofUrl = log.proof ? getSafeUrl(log.proof) : null;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">
            {problem?.title ?? (log.problemId ? "Problem unavailable" : "Tutoring session")}
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            {log.sessionDate
              ? formatSessionDate(log.sessionDate)
              : formatDate(log.createdAt)}
            {log.timeIn && log.timeOut
              ? ` · ${log.timeIn}–${log.timeOut}`
              : ""}
          </p>
        </div>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-zinc-700">
        {log.summary}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-zinc-50 p-4 text-sm">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Tutor
          </dt>
          <dd className="mt-1 break-words font-medium text-zinc-900">
            {personLabel(log.tutorId, tutors, currentUserId, "You", "Tutor unavailable")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Student
          </dt>
          <dd className="mt-1 break-words font-medium text-zinc-900">
            {personLabel(log.studentId, students, currentUserId, "You", "Student unavailable")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Time spent
          </dt>
          <dd className="mt-1 font-medium text-zinc-900">
            {log.durationMinutes} minutes
          </dd>
        </div>
      </dl>

      {log.problemId && problem?.archived ? (
        <p className="mt-3 text-xs font-medium text-zinc-500">
          This problem is archived.
        </p>
      ) : null}
      {log.proof ? (
        <div className="mt-4 text-sm">
          <span className="font-medium text-zinc-700">Proof: </span>
          {proofUrl ? (
            <a
              href={proofUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all font-medium text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
            >
              Open proof
            </a>
          ) : (
            <span className="break-words text-zinc-600">{log.proof}</span>
          )}
        </div>
      ) : null}

    </article>
  );
}

function FilterSelect({
  id,
  label,
  options,
  placeholder,
}: {
  id: "tutorId" | "studentId";
  label: string;
  options: PersonOption[];
  placeholder: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-zinc-900"
      >
        {label}
      </label>
      <select
        id={id}
        name={id}
        defaultValue=""
        className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
      >
        <option value="">{placeholder}</option>
        {options.map((person) => (
          <option key={person.id} value={person.id}>
            {personLabelFromOption(person)}
          </option>
        ))}
      </select>
    </div>
  );
}

function personLabel(
  id: string,
  people: PersonOption[],
  currentUserId: string,
  selfLabel: string,
  unavailableLabel: string,
) {
  if (id === currentUserId) {
    return selfLabel;
  }
  const person = people.find((option) => option.id === id);
  return person ? personLabelFromOption(person) : unavailableLabel;
}

function personLabelFromOption(person: PersonOption) {
  if (person.name && person.email) {
    return `${person.name} · ${person.email}`;
  }
  return person.name ?? person.email ?? "Unnamed user";
}

function formatDifficulty(difficulty: string) {
  return difficulty.charAt(0) + difficulty.slice(1).toLowerCase();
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

function formatSessionDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getSafeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function hasActiveFilters(filters: ContributionFilters) {
  return Object.values(filters).some(Boolean);
}

function readFilterValue(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function isContributionLogList(
  value: unknown,
): value is ContributionLog[] {
  return Array.isArray(value) && value.every(isContributionLog);
}

function isContributionLog(value: unknown): value is ContributionLog {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "tutorId" in value &&
    typeof value.tutorId === "string" &&
    "studentId" in value &&
    typeof value.studentId === "string" &&
    "problemId" in value &&
    (typeof value.problemId === "string" || value.problemId === null) &&
    "sessionDate" in value &&
    (typeof value.sessionDate === "string" || value.sessionDate === null) &&
    "timeIn" in value &&
    (typeof value.timeIn === "string" || value.timeIn === null) &&
    "timeOut" in value &&
    (typeof value.timeOut === "string" || value.timeOut === null) &&
    "durationMinutes" in value &&
    typeof value.durationMinutes === "number" &&
    "summary" in value &&
    typeof value.summary === "string" &&
    "proof" in value &&
    (typeof value.proof === "string" || value.proof === null) &&
    "createdAt" in value &&
    typeof value.createdAt === "string"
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
    console.error("Could not read contribution API error response", reason);
  }
  return `Request failed (HTTP ${response.status}). Please try again.`;
}
