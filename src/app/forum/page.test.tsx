import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findProblems: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    problem: { findMany: mocks.findProblems },
  },
}));

vi.mock("@/components/forum/forum-post-list", () => ({
  ForumPostList: ({ problems }: { problems: { id: string }[] }) => (
    <div data-problems={problems.map(({ id }) => id).join(",")} />
  ),
}));

import ForumPage from "./page";

describe("ForumPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findProblems.mockResolvedValue([{ id: "problem-id" }]);
  });

  it("renders a public forum listing with linked problem options", async () => {
    const page = await ForumPage();
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Community forum");
    expect(html).toContain('href="/forum/new"');
    expect(html).toContain('data-problems="problem-id"');
    expect(mocks.findProblems).toHaveBeenCalledWith(
      expect.objectContaining({
        select: {
          id: true,
          title: true,
          difficulty: true,
          archived: true,
        },
      }),
    );
  });
});
