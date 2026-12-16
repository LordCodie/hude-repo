import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  listSubmissions: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/submission-list.service", () => ({
  listSubmissions: mocks.listSubmissions,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import SubmissionsPage from "./page";

const submission = {
  id: "ck1234567890abcdefghijkl",
  status: "PASSED" as const,
  score: 100,
  createdAt: new Date("2026-12-10T00:00:00Z"),
  problem: {
    id: "ck1234567890abcdefghijklm",
    title: "Add two numbers",
  },
};

describe("SubmissionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.listSubmissions.mockResolvedValue([submission]);
  });

  it("renders user-scoped submission history", async () => {
    const page = await SubmissionsPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("My submissions");
    expect(html).toContain("Add two numbers");
    expect(html).toContain("PASSED");
    expect(html).toContain("100%");
    expect(mocks.listSubmissions).toHaveBeenCalledWith({
      userId: "user-id",
      limit: 50,
    });
  });

  it("passes a validated limit", async () => {
    await SubmissionsPage({
      searchParams: Promise.resolve({ limit: "25" }),
    });

    expect(mocks.listSubmissions).toHaveBeenCalledWith({
      userId: "user-id",
      limit: 25,
    });
  });

  it("allows lead tutors to review another user", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "reviewer-id",
      role: "LEAD_TUTOR",
      sessionVersion: 0,
    });
    const page = await SubmissionsPage({
      searchParams: Promise.resolve({
        userId: "ck1234567890abcdefghijkl",
        limit: "10",
      }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("Reviewed submissions");
    expect(mocks.listSubmissions).toHaveBeenCalledWith({
      userId: "ck1234567890abcdefghijkl",
      limit: 10,
    });
  });

  it("rejects another user's history for a student", async () => {
    const page = await SubmissionsPage({
      searchParams: Promise.resolve({
        userId: "ck1234567890abcdefghijkl",
      }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("You cannot view those submissions");
    expect(mocks.listSubmissions).not.toHaveBeenCalled();
  });

  it("shows an empty state", async () => {
    mocks.listSubmissions.mockResolvedValue([]);
    const page = await SubmissionsPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("No submissions found");
  });

  it("redirects unauthenticated users", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      SubmissionsPage({
        searchParams: Promise.resolve({}),
      }),
    ).rejects.toThrow("redirect:/sign-in");
  });
});
