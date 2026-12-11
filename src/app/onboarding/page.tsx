import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/auth/onboarding-form";
import { requireSessionUser } from "@/lib/auth/require-session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function OnboardingPage() {
  const user = await requireSessionUser();
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { onboardingComplete: true },
  });
  if (!profile) {
    redirect("/sign-in");
  }
  if (profile.onboardingComplete) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-md rounded-lg border border-zinc-200 p-6">
        <h1 className="text-2xl font-semibold">Complete your profile</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Choose a display name and avatar.
        </p>
        <div className="mt-6">
          <OnboardingForm role={user.role} />
        </div>
      </section>
    </main>
  );
}
