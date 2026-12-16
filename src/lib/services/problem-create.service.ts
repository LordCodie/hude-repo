import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

export type ProblemCreateInput = {
  title: string;
  description: string;
  starterCode: string;
  hiddenTestCode: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  pointValue: number;
};

export async function createProblem(
  creatorId: string,
  input: ProblemCreateInput,
) {
  if (
    !creatorId ||
    !input.title ||
    !input.description ||
    !input.hiddenTestCode
  ) {
    throw new AppError(
      "Required problem fields are missing",
      "VALIDATION_ERROR",
      400,
    );
  }

  return prisma.problem.create({
    data: {
      ...input,
      creatorId,
    },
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
