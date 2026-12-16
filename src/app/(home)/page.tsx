import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "HuDe",
  description: "Your HuDe learning and tutoring dashboard.",
};

export default async function Home() {
  await io();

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
