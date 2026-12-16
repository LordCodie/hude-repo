"use client";

import { useActionState } from "react";

import {
  createProblemAction,
  type ProblemCreateState,
} from "@/app/problems/new/actions";

const initialState: ProblemCreateState = {};

export function ProblemCreateForm() {
  const [state, action, pending] = useActionState(
    createProblemAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-7">
      <div className="grid gap-6 lg:grid-cols-2">
        <Field
          id="title"
          label="Problem title"
          help="3–160 characters."
          required
          maxLength={160}
          placeholder="Add two numbers"
        />

        <Field
          id="pointValue"
          label="Point value"
          help="1–1000 points."
          required
          type="number"
          min={1}
          max={1000}
          defaultValue="10"
        />
      </div>

      <Field
        id="description"
        label="Problem description"
        help="Explain the task in 10–20,000 characters."
        required
        multiline
        rows={7}
        maxLength={20_000}
        placeholder="Describe the input, output, and constraints."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <CodeField
          id="starterCode"
          label="Starter code"
          help="Code shown to students. Maximum 50,000 characters."
          maxLength={50_000}
          placeholder={"def add(a, b):\n    pass"}
        />
        <CodeField
          id="hiddenTestCode"
          label="Hidden Pytest tests"
          help="Tests are never shown to students."
          required
          minLength={10}
          maxLength={100_000}
          placeholder={"from solution import add\n\n\ndef test_add():\n    assert add(2, 3) == 5"}
        />
      </div>

      <div>
        <label
          htmlFor="difficulty"
          className="block text-sm font-medium text-zinc-900"
        >
          Difficulty
        </label>
        <select
          id="difficulty"
          name="difficulty"
          required
          defaultValue=""
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="" disabled>
            Choose difficulty
          </option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creating problem…" : "Create problem"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  help,
  multiline = false,
  ...props
}: {
  id: string;
  label: string;
  help: string;
  multiline?: boolean;
  [key: string]: unknown;
}) {
  const inputProps = {
    id,
    name: id,
    "aria-describedby": `${id}-help`,
    className:
      "mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100",
    ...props,
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-zinc-900"
      >
        {label}
      </label>
      {multiline ? (
        <textarea {...inputProps} />
      ) : (
        <input {...inputProps} />
      )}
      <p id={`${id}-help`} className="mt-2 text-sm text-zinc-500">
        {help}
      </p>
    </div>
  );
}

function CodeField({
  id,
  label,
  help,
  ...props
}: {
  id: string;
  label: string;
  help: string;
  [key: string]: unknown;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-zinc-900"
      >
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        rows={12}
        spellCheck={false}
        aria-describedby={`${id}-help`}
        className="mt-2 w-full resize-y rounded-xl border border-zinc-300 bg-zinc-950 px-4 py-4 font-mono text-sm leading-6 text-zinc-100 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        {...props}
      />
      <p id={`${id}-help`} className="mt-2 text-sm text-zinc-500">
        {help}
      </p>
    </div>
  );
}
