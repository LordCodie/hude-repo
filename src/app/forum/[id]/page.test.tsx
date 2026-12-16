import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
}));

vi.mock("@/components/forum/forum-post-detail", () => ({
  ForumPostDetail: ({
    postId,
    currentUser,
  }: {
    postId: string;
    currentUser: { id: string; role: string } | null;
  }) => (
    <div
      data-post-id={postId}
      data-user-id={currentUser?.id ?? ""}
      data-user-role={currentUser?.role ?? ""}
    />
  ),
}));

import ForumPostPage from "./page";

describe("ForumPostPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue(null);
  });

  it("renders the discussion publicly when no user is signed in", async () => {
    const page = await ForumPostPage({
      params: Promise.resolve({ id: "ck1234567890abcdefghijkl" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Back to forum");
    expect(html).toContain('data-post-id="ck1234567890abcdefghijkl"');
    expect(html).toContain('data-user-id=""');
    expect(mocks.getSessionUser).toHaveBeenCalledOnce();
  });

  it("passes the signed-in user for ownership-aware actions", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      name: "Lead Tutor",
      role: "LEAD_TUTOR",
    });

    const page = await ForumPostPage({
      params: Promise.resolve({ id: "ck1234567890abcdefghijkl" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain('data-user-id="ck1234567890abcdefghijklm"');
    expect(html).toContain('data-user-role="LEAD_TUTOR"');
  });

  it("rejects malformed discussion IDs", async () => {
    await expect(
      ForumPostPage({ params: Promise.resolve({ id: "invalid" }) }),
    ).rejects.toThrow("NOT_FOUND");
    expect(mocks.getSessionUser).not.toHaveBeenCalled();
  });
});
