import type { Prisma } from "@prisma/client";

import { prisma } from "../db/prisma";
import { runPytest } from "./grading.service";
import {
  ResourceConflictError,
  ResourceNotFoundError,
} from "./errors";

export type GradingResult = {
  status: "PASSED" | "FAILED" | "ERROR";
  score: number;
  stdout: string;
  stderr: string;
};

type TransactionClient = Prisma.TransactionClient;

export async function awardFirstPass(
  tx: TransactionClient,
  input: {
    userId: string;
    problemId: string;
    pointValue: number;
  },
) {
  const pass = await tx.problemPass.createMany({
    data: {
      userId: input.userId,
      problemId: input.problemId,
      pointsAwarded: input.pointValue,
    },
    skipDuplicates: true,
  });
  if (pass.count === 0) {
    return false;
  }

  await tx.user.update({
    where: { id: input.userId },
    data: {
      passPoints: { increment: input.pointValue },
      points: { increment: input.pointValue },
    },
  });
  return true;
}

export async function saveGradingResult(
  submissionId: string,
  userId: string,
  problemId: string,
  pointValue: number,
  result: GradingResult,
) {
  return prisma.$transaction(async (tx) => {
    assertSubmissionState("PENDING", result.status);
    const transition = await tx.submission.updateMany({
      where: { id: submissionId, status: "PENDING" },
      data: {
        status: result.status,
        score: result.score,
        stdout: result.stdout,
        stderr: result.stderr,
      },
    });
    if (transition.count !== 1) {
      throw new ResourceConflictError(
        "Submission state already changed",
      );
    }

    if (result.status === "PASSED") {
      await awardFirstPass(tx, {
        userId,
        problemId,
        pointValue,
      });
    }

    return tx.submission.findUniqueOrThrow({
      where: { id: submissionId },
    });
  });
}

export async function createSubmission(
  userId: string,
  problemId: string,
  code: string,
) {
  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    select: {
      id: true,
      pointValue: true,
      hiddenTestCode: true,
      archived: true,
    },
  });
  if (!problem || problem.archived) {
    throw new ResourceNotFoundError("Problem not found");
  }

  const submission = await prisma.submission.create({
    data: {
      userId,
      problemId: problem.id,
      code,
      status: "PENDING",
    },
  });
  return { problem, submission };
}

export async function submitProblem(
  userId: string,
  problemId: string,
  code: string,
) {
  const { problem, submission } = await createSubmission(
    userId,
    problemId,
    code,
  );
  const result = await runPytest(code, problem.hiddenTestCode);
  return saveGradingResult(
    submission.id,
    userId,
    problem.id,
    problem.pointValue,
    result,
  );
}

export function assertSubmissionState(
  current: "PENDING" | "RUNNING" | "PASSED" | "FAILED" | "ERROR",
  next: "PENDING" | "RUNNING" | "PASSED" | "FAILED" | "ERROR",
) {
  if (current === "PENDING" && next === "PASSED") {
    return;
  }
  if (current === "PENDING" && next === "FAILED") {
    return;
  }
  if (current === "PENDING" && next === "ERROR") {
    return;
  }
  if (current === next) {
    return;
  }
  throw new ResourceConflictError("Invalid submission state transition");
}
