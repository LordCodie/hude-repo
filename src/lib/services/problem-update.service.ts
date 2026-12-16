import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

export type ProblemUpdateInput = {
  title?: string;
  description?: string;
  starterCode?: string;
  hiddenTestCode?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  pointValue?: number;
  archived?: boolean;
};

export async function updateProblem(
  problemId: string,
  input: ProblemUpdateInput,
) {
  const existing = await prisma.problem.findUnique({
    where: { id: problemId },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError("Problem not found", "NOT_FOUND", 404);
  }

  return prisma.problem.update({
    where: { id: problemId },
    data: input,
    select: {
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
    },
  });
}
