"use server";

import type { SubmissionStatus } from "@prisma/client";
import { refresh } from "next/cache";

import { getSessionUser } from "@/lib/auth/session";
import { isAppError } from "@/lib/errors/app-error";
import { submitProblem } from "@/lib/services/submission.service";
import { submissionSchema } from "@/lib/validations/schemas";

export type SubmissionFormState = {
  error?: string;
  result?: {
    id: string;
    status: SubmissionStatus;
    score: number;
    stdout: string | null;
    stderr: string | null;
  };
};

export async function submitProblemAction(
  problemId: string,
  _previousState: SubmissionFormState,
  formData: FormData,
): Promise<SubmissionFormState> {
  const parsed = submissionSchema.safeParse({
    code: formData.get("code"),
  });
  if (!parsed.success) {
    return {
      error: "Enter code before running the tests.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return {
      error: "Sign in to submit your solution.",
    };
  }

  try {
    const result = await submitProblem(
      user.id,
      problemId,
      parsed.data.code,
    );
    refresh();
    return {
      result: {
        id: result.id,
        status: result.status,
        score: result.score,
        stdout: result.stdout,
        stderr: result.stderr,
      },
    };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Problem submission failed", error);
    return {
      error: "We could not grade your solution. Please try again.",
    };
  }
}
