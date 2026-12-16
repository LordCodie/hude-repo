"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { getSessionUser, hasRole } from "@/lib/auth/session";
import { isAppError } from "@/lib/errors/app-error";
import { updateProblem } from "@/lib/services/problem-update.service";
import { problemUpdateSchema } from "@/lib/validations/schemas";

export type ProblemEditState = {
  error?: string;
  success?: string;
};

export async function updateProblemAction(
  problemId: string,
  _previousState: ProblemEditState,
  formData: FormData,
): Promise<ProblemEditState> {
  const archived = formData.get("archived");
  const parsed = problemUpdateSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    starterCode: formData.get("starterCode"),
    hiddenTestCode: formData.get("hiddenTestCode"),
    difficulty: formData.get("difficulty"),
    pointValue: Number(formData.get("pointValue")),
    ...(archived !== null ? { archived: archived === "true" } : {}),
  });
  if (!parsed.success) {
    return {
      error:
        "Check the title, description, code, difficulty, point value, and archive choice.",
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
      error: "Only tutors and administrators can edit problems.",
    };
  }

  try {
    await updateProblem(problemId, parsed.data);
    refresh();
    return {
      success: parsed.data.archived
        ? "Problem archived. Submission history was preserved."
        : "Problem updated.",
    };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Problem update failed", error);
    return {
      error: "We could not update the problem. Please try again.",
    };
  }
}
