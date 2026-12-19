import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  redirect: vi.fn(),
  findProblems: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    problem: { findMany: mocks.findProblems },
  },
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/forum/forum-post-create-form", () => ({
  ForumPostCreateForm: ({
    problems,
    selectedProblemId,
  }: {
    problems: { id: string }[];
    selectedProblemId?: string;
  }) => (
    <div
      data-problems={problems.map(({ id }) => id).join(",")}
      data-selected-problem={selectedProblemId}
    />
  ),
}));

import NewForumPostPage from "./page";

describe("NewForumPostPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "student-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.findProblems.mockResolvedValue([{ id: "problem-id" }]);
  });

  it("renders the post form with problem options for an authenticated user", async () => {
    const page = await NewForumPostPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Start a discussion");
    expect(html).toContain('href="/forum"');
    expect(html).toContain('data-problems="problem-id"');
    expect(mocks.findProblems).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { archived: false },
        select: {
          id: true,
          title: true,
          difficulty: true,
        },
      }),
    );
  });

  it("preselects a problem when opened from its problem page", async () => {
    const problemId = "ck1234567890abcdefghijkl";
    mocks.findProblems.mockResolvedValue([{ id: problemId }]);
    const page = await NewForumPostPage({
      searchParams: Promise.resolve({ problemId }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain(`data-selected-problem="${problemId}"`);
  });

  it("redirects unauthenticated users to sign-in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      NewForumPostPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("redirect:/sign-in");
    expect(mocks.findProblems).not.toHaveBeenCalled();
  });
});
