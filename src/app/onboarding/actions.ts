"use server";

import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { onboardingSchema } from "@/lib/validations/schemas";

export type OnboardingState = {
  error?: string;
};

export async function completeOnboardingAction(
  _previousState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const campusOther = formData.get("campusOther");
  const linkedinUrl = formData.get("linkedinUrl");
  const interestingFact = formData.get("interestingFact");
  const parsed = onboardingSchema.safeParse({
    name: formData.get("name"),
    avatarKey: formData.get("avatarKey"),
    campus: formData.get("campus"),
    campusOther:
      typeof campusOther === "string" ? campusOther : undefined,
    linkedinUrl:
      typeof linkedinUrl === "string" ? linkedinUrl : undefined,
    interestingFact:
      typeof interestingFact === "string" ? interestingFact : undefined,
  });
  if (!parsed.success) {
    return {
      error:
        "Check your name, avatar, campus, LinkedIn URL, and interesting fact. Enter a campus name if you choose Other.",
    };
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect("/sign-in");
  }

  let profile;
  try {
    profile = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { id: true },
    });
  } catch (error) {
    console.error("Onboarding profile lookup failed", error);
    return {
      error: "We could not load your profile. Please try again.",
    };
  }
  if (!profile) {
    redirect("/sign-in");
  }

  try {
    await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name: parsed.data.name,
        avatarKey: parsed.data.avatarKey,
        campus: parsed.data.campus,
        campusOther:
          parsed.data.campus === "OTHER"
            ? parsed.data.campusOther
            : null,
        linkedinUrl: parsed.data.linkedinUrl ?? null,
        interestingFact: parsed.data.interestingFact ?? null,
        onboardingComplete: true,
      },
    });
  } catch (error) {
    console.error("Onboarding update failed", error);
    return {
      error: "We could not save your profile. Please try again.",
    };
  }

  redirect("/dashboard");
}
