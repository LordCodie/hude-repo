import { describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma", () => ({
  prisma: {},
}));

import {
  assertSubmissionState,
  awardFirstPass,
} from "./submission.service";
import { ResourceConflictError } from "./errors";

describe("submission business rules", () => {
  it("allows only the current direct terminal transitions", () => {
    expect(() => assertSubmissionState("PENDING", "PASSED")).not.toThrow();
    expect(() => assertSubmissionState("PENDING", "FAILED")).not.toThrow();
    expect(() => assertSubmissionState("PENDING", "ERROR")).not.toThrow();
    expect(() =>
      assertSubmissionState("PASSED", "FAILED"),
    ).toThrow(ResourceConflictError);
  });

  it("awards a first pass once", async () => {
    const createMany = vi.fn().mockResolvedValue({ count: 1 });
    const update = vi.fn().mockResolvedValue({});
    const tx = {
      problemPass: { createMany },
      user: { update },
    };

    await expect(
      awardFirstPass(tx as never, {
        userId: "user-id",
        problemId: "problem-id",
        pointValue: 10,
      }),
    ).resolves.toBe(true);
    expect(createMany).toHaveBeenCalledWith({
      data: {
        userId: "user-id",
        problemId: "problem-id",
        pointsAwarded: 10,
      },
      skipDuplicates: true,
    });
    expect(update).toHaveBeenCalledOnce();
  });

  it("does not award points when the pass already exists", async () => {
    const update = vi.fn();
    const tx = {
      problemPass: {
        createMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      user: { update },
    };

    await expect(
      awardFirstPass(tx as never, {
        userId: "user-id",
        problemId: "problem-id",
        pointValue: 10,
      }),
    ).resolves.toBe(false);
    expect(update).not.toHaveBeenCalled();
  });
});
