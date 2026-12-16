import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  redirect: vi.fn((destination: string) => {
    throw new Error(`REDIRECT:${destination}`);
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("next/navigation", () => ({
  notFound: mocks.notFound,
  redirect: mocks.redirect,
}));

vi.mock("@/components/forum/forum-reply-edit-form", () => ({
  ForumReplyEditForm: ({
    postId,
    replyId,
    currentUser,
  }: {
    postId: string;
    replyId: string;
    currentUser: { id: string; role: string };
  }) => (
    <div
      data-post-id={postId}
      data-reply-id={replyId}
      data-user-id={currentUser.id}
      data-user-role={currentUser.role}
    />
  ),
}));

import ForumReplyEditPage from "./page";

const id = "ck1234567890abcdefghijkl";
const replyId = "ck1234567890abcdefghijklm";

describe("ForumReplyEditPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id,
      name: "Student",
      role: "STUDENT",
    });
  });

  it("renders the edit route for a signed-in user", async () => {
    const page = await ForumReplyEditPage({
      params: Promise.resolve({ id, replyId }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Edit your reply");
    expect(html).toContain(`data-post-id="${id}"`);
    expect(html).toContain(`data-reply-id="${replyId}"`);
    expect(html).toContain('data-user-role="STUDENT"');
  });

  it("redirects signed-out visitors to sign in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(
      ForumReplyEditPage({ params: Promise.resolve({ id, replyId }) }),
    ).rejects.toThrow("REDIRECT:/sign-in");
    expect(mocks.redirect).toHaveBeenCalledWith("/sign-in");
  });

  it("rejects malformed post or reply IDs", async () => {
    await expect(
      ForumReplyEditPage({
        params: Promise.resolve({ id: "invalid", replyId }),
      }),
    ).rejects.toThrow("NOT_FOUND");
    expect(mocks.getSessionUser).not.toHaveBeenCalled();
  });
});
