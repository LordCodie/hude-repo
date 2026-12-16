"use server";

import { redirect } from "next/navigation";

import { getSessionUser, hasRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { onboardingSchema } from "@/lib/validations/schemas";

export type OnboardingState = {
  error?: string;
};

export async function completeOnboardingAction(
  _previousState: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const parsed = onboardingSchema.safeParse({
    name: formData.get("name"),
    avatarKey: formData.get("avatarKey"),
  });
  if (!parsed.success) {
    return { error: "Enter a name and choose an avatar." };
  }

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect("/sign-in");
  }

  let profile;
  try {
    profile = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { role: true },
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

  if (
    parsed.data.avatarKey.startsWith("tutor-") &&
    !hasRole(profile, [
      "PEER_TUTOR",
      "LEAD_TUTOR",
      "ADMIN",
    ])
  ) {
    return { error: "Tutor avatars require a tutor role." };
  }

  try {
    await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name: parsed.data.name,
        avatarKey: parsed.data.avatarKey,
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
