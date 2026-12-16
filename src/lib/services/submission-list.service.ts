import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

export type SubmissionListFilters = {
  userId?: string;
  limit: number;
};

export async function listSubmissions(
  filters: SubmissionListFilters,
) {
  if (!filters.userId) {
    throw new AppError(
      "Authentication required",
      "UNAUTHENTICATED",
      401,
    );
  }

  return prisma.submission.findMany({
    where: {
      userId: filters.userId,
    },
    select: {
      id: true,
      status: true,
      score: true,
      createdAt: true,
      problem: {
        select: { id: true, title: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: filters.limit,
  });
}
