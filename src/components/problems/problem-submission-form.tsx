"use client";

import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useActionState, useState } from "react";

import {
  submitProblemAction,
  type SubmissionFormState,
} from "@/app/problems/[id]/actions";

const initialState: SubmissionFormState = {};

export function ProblemSubmissionForm({
  problemId,
  starterCode,
  authenticated,
}: {
  problemId: string;
  starterCode: string;
  authenticated: boolean;
}) {
  const submitAction = submitProblemAction.bind(null, problemId);
  const [state, action, pending] = useActionState(
    submitAction,
    initialState,
  );
  const [code, setCode] = useState(starterCode);

  return (
    <form action={action} className="space-y-5">
      <div>
        <label
          id="code-label"
          className="block text-sm font-medium text-zinc-900"
        >
          Your solution
        </label>
        <CodeMirror
          value={code}
          height="28rem"
          theme={oneDark}
          extensions={[
            python(),
            EditorView.contentAttributes.of({
              "aria-labelledby": "code-label",
              "aria-describedby": state.error
                ? "code-help code-error"
                : "code-help",
              ...(state.error ? { "aria-invalid": "true" } : {}),
            }),
          ]}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLine: true,
            foldGutter: true,
            bracketMatching: true,
            closeBrackets: true,
            indentOnInput: true,
            tabSize: 4,
          }}
          indentWithTab={true}
          readOnly={!authenticated || pending}
          onChange={setCode}
          className="mt-2 overflow-hidden rounded-xl border border-zinc-700 text-sm focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100"
        />
        <input
          type="hidden"
          name="code"
          value={code}
        />
        <p id="code-help" className="mt-2 text-sm text-zinc-500">
          Python editor · 4-space indentation · Press Tab to indent. Edit the
          starter code, then run the hidden Pytest suite.
        </p>
      </div>

      {state.error ? (
        <p
          id="code-error"
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      {state.result ? (
        <section
          aria-live="polite"
          className={`rounded-xl border p-4 ${
            state.result.status === "PASSED"
              ? "border-emerald-200 bg-emerald-50"
              : state.result.status === "FAILED"
                ? "border-amber-200 bg-amber-50"
                : "border-red-200 bg-red-50"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-zinc-600">
                Grading result
              </p>
              <p className="mt-1 text-lg font-semibold text-zinc-950">
                {state.result.status}
              </p>
            </div>
            <p className="text-2xl font-semibold text-zinc-950">
              {state.result.score}%
            </p>
          </div>

          {state.result.stdout ? (
            <OutputBlock label="stdout" value={state.result.stdout} />
          ) : null}
          {state.result.stderr ? (
            <OutputBlock label="stderr" value={state.result.stderr} />
          ) : null}
        </section>
      ) : null}

      <button
        type="submit"
        disabled={!authenticated || pending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Running tests…" : "Run tests"}
      </button>
    </form>
  );
}

function OutputBlock({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-zinc-950 p-3 text-xs leading-5 text-zinc-100 whitespace-pre-wrap">
        {value}
      </pre>
    </div>
  );
}
