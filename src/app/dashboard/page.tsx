import { redirect } from "next/navigation";

import { signOutAction } from "@/app/dashboard/actions";
import { requireSessionUser } from "@/lib/auth/require-session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export default async function DashboardPage() {
  const user = await requireSessionUser();
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      name: true,
      role: true,
      points: true,
      onboardingComplete: true,
    },
  });
  if (!profile) {
    redirect("/sign-in");
  }
  if (!profile.onboardingComplete) {
    redirect("/onboarding");
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">HuDe dashboard</h1>
          <p className="mt-2 text-zinc-600">
            Welcome, {profile.name ?? user.email ?? "student"}.
          </p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-md border border-zinc-300 px-4 py-2"
          >
            Sign out
          </button>
        </form>
      </div>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 p-4">
          <dt className="text-sm text-zinc-600">Role</dt>
          <dd className="mt-1 font-medium">{profile.role}</dd>
        </div>
        <div className="rounded-lg border border-zinc-200 p-4">
          <dt className="text-sm text-zinc-600">Points</dt>
          <dd className="mt-1 font-medium">{profile.points}</dd>
        </div>
      </dl>
    </main>
  );
}
