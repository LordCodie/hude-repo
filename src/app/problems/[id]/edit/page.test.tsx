import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  getProblemDetail: vi.fn(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/problem.service", () => ({
  getProblemDetail: mocks.getProblemDetail,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  notFound: mocks.notFound,
}));

vi.mock("@/components/problems/problem-edit-form", () => ({
  ProblemEditForm: ({
    title,
    archived,
  }: {
    title: string;
    archived: boolean;
  }) => (
    <div
      data-title={title}
      data-archived={archived ? "true" : "false"}
    />
  ),
}));

import EditProblemPage from "./page";

const problem = {
  id: "ck1234567890abcdefghijkl",
  title: "Add two numbers",
  description: "Implement a function that adds two numbers.",
  starterCode: "def add(a, b):\n    pass",
  difficulty: "EASY" as const,
  pointValue: 10,
  archived: false,
  creatorId: "tutor-id",
  createdAt: new Date(),
  updatedAt: new Date(),
  submissions: [],
};

describe("EditProblemPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "tutor-id",
      role: "PEER_TUTOR",
      sessionVersion: 0,
    });
    mocks.getProblemDetail.mockResolvedValue(problem);
  });

  it("loads existing problem values for an authorized tutor", async () => {
    const page = await EditProblemPage({
      params: Promise.resolve({ id: problem.id }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Edit problem");
    expect(html).toContain('data-title="Add two numbers"');
    expect(html).toContain('data-archived="false"');
  });

  it("redirects unauthenticated users", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      EditProblemPage({
        params: Promise.resolve({ id: problem.id }),
      }),
    ).rejects.toThrow("redirect:/sign-in");
  });

  it("redirects students", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      EditProblemPage({
        params: Promise.resolve({ id: problem.id }),
      }),
    ).rejects.toThrow("redirect:/dashboard");
  });

  it("uses not-found for missing problems", async () => {
    mocks.getProblemDetail.mockResolvedValue(null);
    mocks.notFound.mockImplementation(() => {
      throw new Error("not-found");
    });

    await expect(
      EditProblemPage({
        params: Promise.resolve({ id: problem.id }),
      }),
    ).rejects.toThrow("not-found");
  });
});
