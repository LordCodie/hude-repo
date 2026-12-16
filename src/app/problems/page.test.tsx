import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  listProblems: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/problem.service", () => ({
  listProblems: mocks.listProblems,
}));

import ProblemsPage from "./page";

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
};

describe("ProblemsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.listProblems.mockResolvedValue([problem]);
  });

  it("allows public problem browsing", async () => {
    const page = await ProblemsPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Coding problems");
    expect(html).toContain("Add two numbers");
    expect(mocks.listProblems).toHaveBeenCalledWith({
      userId: undefined,
    });
  });

  it("passes validated filters to the problem service", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    const page = await ProblemsPage({
      searchParams: Promise.resolve({
        difficulty: "MEDIUM",
        completed: "false",
        q: "arrays",
      }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Add two numbers");
    expect(mocks.listProblems).toHaveBeenCalledWith({
      difficulty: "MEDIUM",
      completed: "false",
      q: "arrays",
      userId: "user-id",
    });
  });

  it("requires authentication for completion filters", async () => {
    const page = await ProblemsPage({
      searchParams: Promise.resolve({ completed: "true" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Sign in to filter by completion");
    expect(mocks.listProblems).not.toHaveBeenCalled();
  });

  it("shows an invalid-filter state", async () => {
    const page = await ProblemsPage({
      searchParams: Promise.resolve({ difficulty: "IMPOSSIBLE" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Invalid filters");
    expect(mocks.listProblems).not.toHaveBeenCalled();
  });

  it("shows an empty state", async () => {
    mocks.listProblems.mockResolvedValue([]);
    const page = await ProblemsPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No problems found");
  });
});
