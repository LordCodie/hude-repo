import { AppError } from "../errors/app-error";
import { prisma } from "../db/prisma";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  avatarKey: true,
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
  },
) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: profileSelect,
  });
}

export async function updateAvatar(
  userId: string,
  avatarKey: string,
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
