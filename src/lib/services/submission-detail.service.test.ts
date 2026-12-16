import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  submission: {
    findUnique: vi.fn(),
  },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import { getSubmissionDetail } from "./submission-detail.service";

describe("getSubmissionDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a public submission for the owner", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: "submission-id",
      userId: "user-id",
      code: "print('ok')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id: "problem-id", title: "Problem" },
    });

    const result = await getSubmissionDetail(
      "submission-id",
      "user-id",
      false,
    );

    expect(result).not.toHaveProperty("userId");
    expect(result).toMatchObject({
      status: "PASSED",
      score: 100,
    });
  });

  it("allows a reviewer to read another user's submission", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: "submission-id",
      userId: "student-id",
      code: "print('ok')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id: "problem-id", title: "Problem" },
    });

    await expect(
      getSubmissionDetail("submission-id", "reviewer-id", true),
    ).resolves.toMatchObject({ id: "submission-id" });
  });

  it("rejects another user's submission", async () => {
    prismaMock.submission.findUnique.mockResolvedValue({
      id: "submission-id",
      userId: "student-id",
      code: "print('ok')",
      status: "PASSED",
      score: 100,
      stdout: "1 passed",
      stderr: null,
      createdAt: new Date(),
      problem: { id: "problem-id", title: "Problem" },
    });

    await expect(
      getSubmissionDetail("submission-id", "other-id", false),
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
      status: 403,
    });
  });

  it("returns a not-found error for missing submissions", async () => {
    prismaMock.submission.findUnique.mockResolvedValue(null);

    await expect(
      getSubmissionDetail("missing-id", "user-id", false),
    ).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
  });
});
