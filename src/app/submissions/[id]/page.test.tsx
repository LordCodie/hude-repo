import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  getSubmissionDetail: vi.fn(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/submission-detail.service", () => ({
  getSubmissionDetail: mocks.getSubmissionDetail,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  notFound: mocks.notFound,
}));

import SubmissionPage from "./page";

const submission = {
  id: "ck1234567890abcdefghijkl",
  code: "def add(a, b):\n    return a + b",
  status: "PASSED" as const,
  score: 100,
  stdout: "1 passed",
  stderr: null,
  createdAt: new Date("2026-12-10T00:00:00Z"),
  problem: {
    id: "ck1234567890abcdefghijklm",
    title: "Add two numbers",
  },
};

describe("SubmissionPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
    mocks.getSubmissionDetail.mockResolvedValue(submission);
  });

  it("renders status, score, code, and grading output", async () => {
    const page = await SubmissionPage({
      params: Promise.resolve({ id: submission.id }),
    });
    const html = renderToStaticMarkup(page);

    expect(html).toContain("PASSED");
    expect(html).toContain("100%");
    expect(html).toContain("def add(a, b)");
    expect(html).toContain("1 passed");
    expect(html).toContain("View related problem");
    expect(mocks.getSubmissionDetail).toHaveBeenCalledWith(
      submission.id,
      "user-id",
      false,
    );
  });

  it("allows lead tutors to review another user's submission", async () => {
    mocks.getSessionUser.mockResolvedValue({
      id: "reviewer-id",
      role: "LEAD_TUTOR",
      sessionVersion: 0,
    });

    await SubmissionPage({
      params: Promise.resolve({ id: submission.id }),
    });

    expect(mocks.getSubmissionDetail).toHaveBeenCalledWith(
      submission.id,
      "reviewer-id",
      true,
    );
  });

  it("redirects unauthenticated users", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    mocks.redirect.mockImplementation((path: string) => {
      throw new Error(`redirect:${path}`);
    });

    await expect(
      SubmissionPage({
        params: Promise.resolve({ id: submission.id }),
      }),
    ).rejects.toThrow("redirect:/sign-in");
  });

  it("uses the not-found state for missing submissions", async () => {
    const missing = new Error("Submission not found");
    missing.name = "AppError";
    Object.assign(missing, { status: 404 });
    mocks.getSubmissionDetail.mockRejectedValue(missing);
    mocks.notFound.mockImplementation(() => {
      throw new Error("not-found");
    });

    await expect(
      SubmissionPage({
        params: Promise.resolve({ id: submission.id }),
      }),
    ).rejects.toThrow("not-found");
  });
});
