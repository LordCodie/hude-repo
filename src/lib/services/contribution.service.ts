import { prisma } from "../db/prisma";
import {
  ForbiddenDomainError,
  ResourceConflictError,
  ResourceNotFoundError,
} from "./errors";

export type ContributionResolution = "VERIFIED" | "REJECTED";

export async function resolveContribution(
  input: {
    id: string;
    verifierId: string;
    status: ContributionResolution;
    isReviewer: boolean;
  },
) {
  return prisma.$transaction(async (tx) => {
    const log = await tx.contributionLog.findUnique({
      where: { id: input.id },
      select: {
        tutorId: true,
        studentId: true,
        durationMinutes: true,
        status: true,
      },
    });
    if (!log) {
      throw new ResourceNotFoundError("Contribution log not found");
    }
    if (log.status !== "PENDING") {
      throw new ResourceConflictError(
        "Contribution log already resolved",
      );
    }

    if (
      !input.isReviewer &&
      !(input.verifierId === log.studentId &&
        input.status === "VERIFIED")
    ) {
      throw new ForbiddenDomainError(
        "Not authorized to resolve this log",
      );
    }

    const pointsAwarded =
      input.status === "VERIFIED" ? log.durationMinutes : 0;
    const transition = await tx.contributionLog.updateMany({
      where: { id: input.id, status: "PENDING" },
      data: {
        status: input.status,
        verifierId: input.verifierId,
        verifiedAt: new Date(),
        pointsAwarded,
      },
    });
    if (transition.count !== 1) {
      throw new ResourceConflictError(
        "Contribution log already resolved",
      );
    }

    if (pointsAwarded > 0) {
      await tx.user.update({
        where: { id: log.tutorId },
        data: {
          contributionPoints: { increment: pointsAwarded },
          points: { increment: pointsAwarded },
        },
      });
    }

    return tx.contributionLog.findUnique({
      where: { id: input.id },
    });
  });
}
