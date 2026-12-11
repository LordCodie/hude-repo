import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  user: { findMany: vi.fn() },
  problemPass: { findMany: vi.fn() },
  contributionLog: { findMany: vi.fn() },
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import { calculateLeaderboard } from "./leaderboard.service";

describe("leaderboard business rules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses historical first-pass and contribution awards", async () => {
    prismaMock.user.findMany.mockResolvedValue([
      {
        id: "user-id",
        name: "Student",
        role: "STUDENT",
        passPoints: 0,
        contributionPoints: 0,
      },
    ]);
    prismaMock.problemPass.findMany.mockResolvedValue([
      { userId: "user-id", pointsAwarded: 10 },
    ]);
    prismaMock.contributionLog.findMany.mockResolvedValue([
      { tutorId: "user-id", pointsAwarded: 30 },
    ]);

    await expect(
      calculateLeaderboard(undefined, "7d"),
    ).resolves.toEqual([
      {
        rank: 1,
        id: "user-id",
        name: "Student",
        role: "STUDENT",
        points: 40,
      },
    ]);

    expect(prismaMock.problemPass.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: { in: ["user-id"] },
          createdAt: { gte: expect.any(Date) },
        }),
        select: {
          userId: true,
          pointsAwarded: true,
        },
      }),
    );
    expect(prismaMock.contributionLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: "VERIFIED",
          verifiedAt: { gte: expect.any(Date) },
        }),
        select: {
          tutorId: true,
          pointsAwarded: true,
        },
      }),
    );
  });
});
