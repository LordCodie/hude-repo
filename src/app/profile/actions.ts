"use server";

import { refresh } from "next/cache";

import { getSessionUser } from "@/lib/auth/session";
import { isAppError } from "@/lib/errors/app-error";
import {
  updateAvatar,
  updateProfile,
} from "@/lib/services/profile.service";
import {
  avatarUpdateSchema,
  campusSelectionSchema,
  profileUpdateSchema,
} from "@/lib/validations/schemas";

export type ProfileActionState = {
  error?: string;
  success?: string;
};

export async function updateNameAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = profileUpdateSchema.safeParse({
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return {
      error: "Enter a display name between 1 and 100 characters.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return { error: "Sign in to update your profile." };
  }

  try {
    await updateProfile(user.id, parsed.data);
    refresh();
    return { success: "Display name updated." };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Profile update failed", error);
    return {
      error: "We could not update your profile. Please try again.",
    };
  }
}

export async function updateAvatarAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = avatarUpdateSchema.safeParse({
    avatarKey: formData.get("avatarKey"),
  });
  if (!parsed.success) {
    return { error: "Choose a valid avatar." };
  }

  const user = await getSessionUser();
  if (!user) {
    return { error: "Sign in to update your profile." };
  }

  try {
    await updateAvatar(user.id, parsed.data.avatarKey);
    refresh();
    return { success: "Avatar updated." };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Avatar update failed", error);
    return {
      error: "We could not update your avatar. Please try again.",
    };
  }
}

export async function updateCampusAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const campusOther = formData.get("campusOther");
  const parsed = campusSelectionSchema.safeParse({
    campus: formData.get("campus"),
    campusOther:
      typeof campusOther === "string" ? campusOther : undefined,
  });
  if (!parsed.success) {
    return {
      error: "Choose a campus and enter its name if you select Other.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return { error: "Sign in to update your profile." };
  }

  try {
    await updateProfile(user.id, parsed.data);
    refresh();
    return { success: "Campus updated." };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Campus update failed", error);
    return {
      error: "We could not update your campus. Please try again.",
    };
  }
}

export async function updateLinkedinAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const linkedinUrl = formData.get("linkedinUrl");
  if (typeof linkedinUrl !== "string") {
    return {
      error: "Enter a valid LinkedIn profile URL or leave the field blank.",
    };
  }
  const parsed = profileUpdateSchema.safeParse({
    linkedinUrl,
  });
  if (!parsed.success) {
    return {
      error: "Enter a valid LinkedIn profile URL or leave the field blank.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return { error: "Sign in to update your profile." };
  }

  try {
    await updateProfile(user.id, parsed.data);
    refresh();
    return { success: "LinkedIn profile updated." };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("LinkedIn profile update failed", error);
    return {
      error: "We could not update your LinkedIn profile. Please try again.",
    };
  }
}

export async function updateInterestingFactAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const interestingFact = formData.get("interestingFact");
  if (typeof interestingFact !== "string") {
    return {
      error: "Enter a fact of up to 200 characters or leave the field blank.",
    };
  }
  const parsed = profileUpdateSchema.safeParse({ interestingFact });
  if (!parsed.success) {
    return {
      error: "Enter a fact of up to 200 characters or leave the field blank.",
    };
  }

  const user = await getSessionUser();
  if (!user) {
    return { error: "Sign in to update your profile." };
  }

  try {
    await updateProfile(user.id, parsed.data);
    refresh();
    return { success: "Interesting fact updated." };
  } catch (error) {
    if (isAppError(error)) {
      return { error: error.message };
    }
    console.error("Interesting fact update failed", error);
    return {
      error: "We could not update your interesting fact. Please try again.",
    };
  }
}
