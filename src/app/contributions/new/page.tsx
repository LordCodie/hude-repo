import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ContributionCreateForm } from "@/components/contributions/contribution-create-form";
import { getSessionUser, hasRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = {
  title: "Log tutoring | HuDe",
  description: "Record tutoring assistance for a HuDe student.",
};

export const instant = false;

const tutorRoles = ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"] as const;

export default async function NewContributionPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }
  if (!hasRole(user, tutorRoles)) {
    redirect("/dashboard");
  }

  const [students, problems] = await Promise.all([
    prisma.user.findMany({
      where: {
        role: "STUDENT",
        id: { not: user.id },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: [{ name: "asc" }, { email: "asc" }],
    }),
    prisma.problem.findMany({
      where: { archived: false },
      select: {
        id: true,
        title: true,
        difficulty: true,
      },
      orderBy: { title: "asc" },
    }),
  ]);

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              H
            </span>
            <span className="text-xl font-semibold">HuDe</span>
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Tutor tools
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Log tutoring assistance
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Record who you helped and what you worked on. The student or an
            authorized reviewer can verify the log later.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <ContributionCreateForm
            currentUserId={user.id}
            students={students}
            problems={problems}
          />
        </section>
      </div>
    </main>
  );
}
