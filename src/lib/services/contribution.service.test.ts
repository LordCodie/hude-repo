import { describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));

vi.mock("../db/prisma", () => ({
  prisma: prismaMock,
}));

import {
  ForbiddenDomainError,
  ResourceConflictError,
} from "./errors";
import { resolveContribution } from "./contribution.service";

describe("contribution business rules", () => {
  it("allows the assisted student to verify only their own log", async () => {
    const tx = {
      contributionLog: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({
            tutorId: "tutor-id",
            studentId: "student-id",
            durationMinutes: 30,
            status: "PENDING",
          })
          .mockResolvedValueOnce({
            id: "log-id",
            status: "VERIFIED",
          }),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      user: { update: vi.fn() },
    };
    prismaMock.$transaction.mockImplementation(
      async (callback: (client: typeof tx) => unknown) => callback(tx),
    );

    await expect(
      resolveContribution({
        id: "log-id",
        verifierId: "student-id",
        status: "VERIFIED",
        isReviewer: false,
      }),
    ).resolves.toMatchObject({
      id: "log-id",
      status: "VERIFIED",
    });
    expect(tx.user.update).toHaveBeenCalledOnce();
  });

  it("rejects a student attempting to reject their own log", async () => {
    const tx = {
      contributionLog: {
        findUnique: vi.fn().mockResolvedValue({
          tutorId: "tutor-id",
          studentId: "student-id",
          durationMinutes: 30,
          status: "PENDING",
        }),
      },
    };
    prismaMock.$transaction.mockImplementation(
      async (callback: (client: typeof tx) => unknown) => callback(tx),
    );

    await expect(
      resolveContribution({
        id: "log-id",
        verifierId: "student-id",
        status: "REJECTED",
        isReviewer: false,
      }),
    ).rejects.toBeInstanceOf(ForbiddenDomainError);
  });

  it("rejects repeated resolution", async () => {
    const tx = {
      contributionLog: {
        findUnique: vi.fn().mockResolvedValue({
          tutorId: "tutor-id",
          studentId: "student-id",
          durationMinutes: 30,
          status: "VERIFIED",
        }),
      },
    };
    prismaMock.$transaction.mockImplementation(
      async (callback: (client: typeof tx) => unknown) => callback(tx),
    );

    await expect(
      resolveContribution({
        id: "log-id",
        verifierId: "reviewer-id",
        status: "REJECTED",
        isReviewer: true,
      }),
    ).rejects.toBeInstanceOf(ResourceConflictError);
  });
});
