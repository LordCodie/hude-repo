import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";
import type { AvatarKey } from "../profile/avatars";
import type { CampusKey } from "../profile/campuses";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarKey: true,
  linkedinUrl: true,
  interestingFact: true,
  campus: true,
  campusOther: true,
  points: true,
  onboardingComplete: true,
} as const;

export async function getProfile(userId: string) {
  const profile = await prisma.user.findUnique({
    where: { id: userId },
    select: profileSelect,
  });
  if (!profile) {
    throw new AppError("User not found", "NOT_FOUND", 404);
  }
  return profile;
}

export async function updateProfile(
  userId: string,
  data: {
    name?: string;
    onboardingComplete?: boolean;
    linkedinUrl?: string | null;
    interestingFact?: string | null;
    campus?: CampusKey;
    campusOther?: string;
  },
) {
  const {
    campus,
    campusOther,
    linkedinUrl,
    ...profileData
  } = data;
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...profileData,
      ...(linkedinUrl !== undefined ? { linkedinUrl } : {}),
      ...(campus !== undefined
        ? {
            campus,
            campusOther:
              campus === "OTHER" ? campusOther ?? null : null,
          }
        : {}),
    },
    select: profileSelect,
  });
}

export async function updateAvatar(
  userId: string,
  avatarKey: AvatarKey,
) {
  return prisma.user.update({
    where: { id: userId },
    data: { avatarKey },
    select: {
      id: true,
      avatarKey: true,
    },
  });
}
