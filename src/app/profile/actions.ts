"use server";

import { refresh } from "next/cache";

import { getSessionUser, hasRole } from "@/lib/auth/session";
import { isAppError } from "@/lib/errors/app-error";
import {
  updateAvatar,
  updateProfile,
} from "@/lib/services/profile.service";
import {
  avatarUpdateSchema,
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

  if (
    parsed.data.avatarKey.startsWith("tutor-") &&
    !hasRole(user, ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"])
  ) {
    return { error: "Tutor avatars require a tutor role." };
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
