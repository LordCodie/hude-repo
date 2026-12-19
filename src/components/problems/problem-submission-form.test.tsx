import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@uiw/react-codemirror", () => ({
  default: ({
    value,
    basicSetup,
    indentWithTab,
    theme,
    readOnly,
  }: {
    value: string;
    basicSetup: { tabSize: number; indentOnInput: boolean };
    indentWithTab: boolean;
    theme: unknown;
    readOnly: boolean;
  }) => (
    <div
      data-editor-value={value}
      data-tab-size={basicSetup.tabSize}
      data-auto-indent={basicSetup.indentOnInput ? "true" : "false"}
      data-indent-with-tab={indentWithTab ? "true" : "false"}
      data-theme={theme ? "configured" : "missing"}
      data-read-only={readOnly ? "true" : "false"}
    />
  ),
}));

vi.mock("@/app/problems/[id]/actions", () => ({
  submitProblemAction: vi.fn(),
}));

import { ProblemSubmissionForm } from "./problem-submission-form";

describe("ProblemSubmissionForm", () => {
  it("submits the starter code through an indentation-aware editor", () => {
    const starterCode = "def add(a, b):\n    return a + b";
    const html = renderToStaticMarkup(
      <ProblemSubmissionForm
        problemId="problem-id"
        starterCode={starterCode}
        authenticated
      />,
    );

    expect(html).toContain(`data-editor-value="${starterCode}"`);
    expect(html).toContain('data-tab-size="4"');
    expect(html).toContain('data-auto-indent="true"');
    expect(html).toContain('data-indent-with-tab="true"');
    expect(html).toContain('data-theme="configured"');
    expect(html).toContain('data-read-only="false"');
    expect(html).toContain('type="hidden"');
    expect(html).toContain('name="code"');
    expect(html).toContain(`value="${starterCode}"`);
    expect(html).toContain("Press Tab to indent");
  });

  it("makes the editor read-only when the user is unauthenticated", () => {
    const html = renderToStaticMarkup(
      <ProblemSubmissionForm
        problemId="problem-id"
        starterCode="print('hello')"
        authenticated={false}
      />,
    );

    expect(html).toContain('data-read-only="true"');
  });
});
