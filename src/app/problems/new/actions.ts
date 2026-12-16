"use server";

import { redirect } from "next/navigation";

import { getSessionUser, hasRole } from "@/lib/auth/session";
import { isAppError } from "@/lib/errors/app-error";
import { createProblem } from "@/lib/services/problem-create.service";
import { problemCreateSchema } from "@/lib/validations/schemas";

export type ProblemCreateState = {
  error?: string;
};

export async function createProblemAction(
  _previousState: ProblemCreateState,
  formData: FormData,
): Promise<ProblemCreateState> {
  const parsed = problemCreateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    starterCode: formData.get("starterCode"),
    hiddenTestCode: formData.get("hiddenTestCode"),
    difficulty: formData.get("difficulty"),
    pointValue: Number(formData.get("pointValue")),
  });
  if (!parsed.success) {
    return {
      error:
        "Check the title, description, code, difficulty, and point value.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }
  if (
    !hasRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"])
  ) {
    return {
      error: "Only tutors and administrators can create problems.",
    };
  }

  let problem;
  try {
    problem = await createProblem(user.id, parsed.data);
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Problem creation failed", error);
    return {
      error: "We could not create the problem. Please try again.",
    };
  }

  redirect(`/problems/${problem.id}`);
}
