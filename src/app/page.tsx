import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function Home() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { onboardingComplete: true },
  });
  if (!profile) {
    redirect("/sign-in");
  }
  redirect(profile.onboardingComplete ? "/dashboard" : "/onboarding");
}
