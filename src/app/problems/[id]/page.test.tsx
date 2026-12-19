import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  getProblemDetail: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/problem.service", () => ({
  getProblemDetail: mocks.getProblemDetail,
}));

vi.mock("@/components/problems/problem-submission-form", () => ({
  ProblemSubmissionForm: ({
    authenticated,
  }: {
    authenticated: boolean;
  }) => (
    <div data-authenticated={authenticated ? "true" : "false"} />
  ),
}));

import ProblemPage from "./page";

const problem = {
  id: "ck1234567890abcdefghijkl",
  title: "Add two numbers",
  description: "Implement a function that adds two numbers.",
  starterCode: "def add(a, b):\n    pass",
  difficulty: "EASY" as const,
  pointValue: 10,
  archived: false,
  creatorId: "ck1234567890abcdefghijklm",
  createdAt: new Date("2026-12-10T00:00:00Z"),
  updatedAt: new Date("2026-12-10T00:00:00Z"),
  submissions: [],
};

describe("ProblemPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.getProblemDetail.mockResolvedValue(problem);
  });

  it("renders public problem details without hidden tests", async () => {
    const page = await ProblemPage({
      params: Promise.resolve({ id: problem.id }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Add two numbers");
    expect(html).toContain("Implement a function");
    expect(html).toContain("def add(a, b)");
    expect(html).toContain("10 points");
    expect(html).toContain("Questions about this problem");
    expect(html).toContain("Sign in to ask a question");
    expect(html).toContain('href="/sign-in"');
    expect(html).not.toContain("hiddenTestCode");
    expect(html).toContain('data-authenticated="false"');
  });

  it("renders the current user's submission history", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.getProblemDetail.mockResolvedValue({
      ...problem,
      submissions: [
        {
          id: "submission-id",
          status: "PASSED",
          score: 100,
          createdAt: new Date("2026-12-10T00:00:00Z"),
        },
      ],
    });

    const page = await ProblemPage({
      params: Promise.resolve({ id: problem.id }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("PASSED");
    expect(html).toContain("100%");
    expect(html).toContain('data-authenticated="true"');
    expect(html).toContain("Ask a question");
    expect(html).toContain(`/forum/new?problemId=${problem.id}`);
  });
});
