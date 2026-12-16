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

vi.mock("@/components/forum/forum-post-edit-form", () => ({
  ForumPostEditForm: ({
    postId,
    currentUser,
  }: {
    postId: string;
    currentUser: { id: string; role: string };
  }) => (
    <div
      data-post-id={postId}
      data-user-id={currentUser.id}
      data-user-role={currentUser.role}
    />
  ),
}));

import ForumPostEditPage from "./page";

describe("ForumPostEditPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "ck1234567890abcdefghijklm",
      name: "Student",
      role: "STUDENT",
    });
  });

  it("renders the edit route for a signed-in post author", async () => {
    const page = await ForumPostEditPage({
      params: Promise.resolve({ id: "ck1234567890abcdefghijkl" }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Edit your post");
    expect(html).toContain('data-post-id="ck1234567890abcdefghijkl"');
    expect(html).toContain('data-user-role="STUDENT"');
  });

  it("redirects signed-out visitors to sign in", async () => {
    mocks.getSessionUser.mockResolvedValue(null);

    await expect(
      ForumPostEditPage({
        params: Promise.resolve({ id: "ck1234567890abcdefghijkl" }),
      }),
    ).rejects.toThrow("REDIRECT:/sign-in");
    expect(mocks.redirect).toHaveBeenCalledWith("/sign-in");
  });

  it("rejects malformed post IDs", async () => {
    await expect(
      ForumPostEditPage({ params: Promise.resolve({ id: "invalid" }) }),
    ).rejects.toThrow("NOT_FOUND");
    expect(mocks.getSessionUser).not.toHaveBeenCalled();
  });
});
