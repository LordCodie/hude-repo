import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

export async function getSubmissionDetail(
  submissionId: string,
  userId: string,
  isReviewer: boolean,
) {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      userId: true,
      code: true,
      status: true,
      score: true,
      stdout: true,
      stderr: true,
      createdAt: true,
      problem: {
        select: { id: true, title: true },
      },
    },
  });

  if (!submission) {
    throw new AppError(
      "Submission not found",
      "NOT_FOUND",
      404,
    );
  }
  if (submission.userId !== userId && !isReviewer) {
    throw new AppError(
      "Forbidden",
      "FORBIDDEN",
      403,
    );
  }

  const publicSubmission = {
    id: submission.id,
    code: submission.code,
    status: submission.status,
    score: submission.score,
    stdout: submission.stdout,
    stderr: submission.stderr,
    createdAt: submission.createdAt,
    problem: submission.problem,
  };
  return publicSubmission;
}
