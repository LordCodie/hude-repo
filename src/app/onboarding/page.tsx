import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingForm } from "@/components/auth/onboarding-form";
import { requireSessionUser } from "@/lib/auth/require-session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Complete your profile | HuDe",
  description: "Choose your HuDe display name and avatar.",
};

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
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-6 sm:px-6 sm:py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(32rem,0.9fr)] lg:p-0">
      <section className="mx-auto flex w-full max-w-2xl flex-col justify-center lg:max-w-none lg:px-12 xl:px-20">
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            H
          </div>
          <span className="text-xl font-semibold text-zinc-950">HuDe</span>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:max-w-xl lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <p className="text-sm font-semibold text-indigo-600">
            One last step
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            Complete your profile
          </h1>
          <p className="mt-3 max-w-lg text-base leading-7 text-zinc-600">
            Choose the name and avatar other HuDe users will see.
          </p>

          <div className="mt-8">
            <OnboardingForm role={user.role} />
          </div>
        </div>
      </section>

      <aside className="hidden min-h-screen bg-indigo-600 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-white text-xl font-bold text-indigo-600">
            H
          </div>
          <span className="text-2xl font-semibold">HuDe</span>
        </div>

        <div className="max-w-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-200">
            Your HuDe identity
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight xl:text-5xl">
            Make it easy for the community to recognize you.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-indigo-100">
            Your role determines which tutor avatars are available.
          </p>
        </div>

        <p className="text-sm text-indigo-200">
          You can update your profile later.
        </p>
      </aside>
    </main>
  );
}
