import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

export type ProblemListFilters = {
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  completed?: "true" | "false";
  q?: string;
  userId?: string;
};

const publicProblemSelect = {
  id: true,
  title: true,
  description: true,
  starterCode: true,
  difficulty: true,
  pointValue: true,
  archived: true,
  creatorId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function listProblems(filters: ProblemListFilters) {
  if (filters.completed && !filters.userId) {
    throw new AppError(
      "Authentication required",
      "UNAUTHENTICATED",
      401,
    );
  }

  return prisma.problem.findMany({
    where: {
      archived: false,
      ...(filters.difficulty
        ? { difficulty: filters.difficulty }
        : {}),
      ...(filters.q
        ? {
            OR: [
              {
                title: {
                  contains: filters.q,
                  mode: "insensitive" as const,
                },
              },
              {
                description: {
                  contains: filters.q,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
      ...(filters.completed === "true"
        ? {
            submissions: {
              some: {
                userId: filters.userId!,
                status: "PASSED",
              },
            },
          }
        : {}),
      ...(filters.completed === "false"
        ? {
            submissions: {
              none: {
                userId: filters.userId!,
                status: "PASSED",
              },
            },
          }
        : {}),
    },
    select: publicProblemSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function getProblemDetail(
  problemId: string,
  userId?: string,
) {
  return prisma.problem.findUnique({
    where: { id: problemId },
    select: {
      ...publicProblemSelect,
      submissions: userId
        ? {
            where: { userId },
            select: {
              id: true,
              status: true,
              score: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
          }
        : false,
    },
  });
}
