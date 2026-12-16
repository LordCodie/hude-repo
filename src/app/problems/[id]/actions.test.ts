import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  submitProblem: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: mocks.getSessionUser,
}));

vi.mock("@/lib/services/submission.service", () => ({
  submitProblem: mocks.submitProblem,
}));

vi.mock("next/cache", () => ({
  refresh: mocks.refresh,
}));

import { submitProblemAction } from "./actions";

describe("submitProblemAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionUser.mockResolvedValue({
      id: "user-id",
      role: "STUDENT",
      sessionVersion: 0,
    });
  });

  it("validates code before grading", async () => {
    const result = await submitProblemAction(
      "problem-id",
      {},
      new FormData(),
    );

    expect(result.error).toBe("Enter code before running the tests.");
    expect(mocks.submitProblem).not.toHaveBeenCalled();
  });

  it("requires authentication", async () => {
    mocks.getSessionUser.mockResolvedValue(null);
    const data = new FormData();
    data.set("code", "def add(a, b): return a + b");

    const result = await submitProblemAction(
      "problem-id",
      {},
      data,
    );

    expect(result.error).toBe("Sign in to submit your solution.");
    expect(mocks.submitProblem).not.toHaveBeenCalled();
  });

  it("returns grading results and refreshes the page", async () => {
    const data = new FormData();
    data.set("code", "def add(a, b): return a + b");
    mocks.submitProblem.mockResolvedValue({
      id: "submission-id",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: "",
    });

    const result = await submitProblemAction(
      "problem-id",
      {},
      data,
    );

    expect(result.result).toMatchObject({
      status: "PASSED",
      score: 100,
    });
    expect(mocks.refresh).toHaveBeenCalled();
  });
});
