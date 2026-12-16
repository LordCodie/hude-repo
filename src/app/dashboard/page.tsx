import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { signOutAction } from "@/app/dashboard/actions";
import { isWeThinkCodeStudentEmail } from "@/lib/auth/email";
import { requireSessionUser } from "@/lib/auth/require-session";
import type { AppRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard | HuDe",
  description: "Your HuDe overview and feature navigation.",
};

type FeatureLink = {
  href: string;
  title: string;
  description: string;
};

const commonFeatures: FeatureLink[] = [
  {
    href: "/problems",
    title: "Problems",
    description: "Browse challenges and submit your solutions.",
  },
  {
    href: "/submissions",
    title: "My submissions",
    description: "Review your grading history and results.",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    description: "See how your points compare with the community.",
  },
  {
    href: "/forum",
    title: "Forum",
    description: "Ask questions and learn with other students.",
  },
  {
    href: "/profile",
    title: "Profile",
    description: "Update your display name and avatar.",
  },
];

const tutorFeatures: FeatureLink[] = [
  {
    href: "/contributions",
    title: "Contributions",
    description: "Review and verify tutoring assistance logs.",
  },
  {
    href: "/contributions/new",
    title: "Log tutoring",
    description: "Record a tutoring session and its proof.",
  },
  {
    href: "/problems/new",
    title: "Create a problem",
    description: "Add a coding challenge for the community.",
  },
];

const adminFeatures: FeatureLink[] = [
  {
    href: "/admin",
    title: "Administration",
    description: "Manage user roles and administrator controls.",
  },
];

const studentFeature: FeatureLink = {
  href: "/tutor-application",
  title: "Apply to tutor",
  description: "Apply to support other students as a peer tutor.",
};

function featureLinksFor(
  role: AppRole,
  email: string | null,
) {
  const tutor =
    role === "PEER_TUTOR" || role === "LEAD_TUTOR" || role === "ADMIN";
  return [
    ...commonFeatures,
    ...(role === "STUDENT" &&
    email !== null &&
    isWeThinkCodeStudentEmail(email)
      ? [studentFeature]
      : []),
    ...(tutor ? tutorFeatures : []),
    ...(role === "ADMIN" ? adminFeatures : []),
  ];
}

function formatRole(role: AppRole) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function DashboardPage() {
  const user = await requireSessionUser();
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      name: true,
      email: true,
      role: true,
      points: true,
      avatarKey: true,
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

          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-indigo-600">
                Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Welcome, {profile.name ?? user.email ?? "student"}.
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
                Continue learning, submit solutions, and connect with the
                WeThinkCode_ community.
              </p>
            </div>

            <div
              className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-xl font-bold text-indigo-700"
              aria-hidden="true"
            >
              {profile.avatarKey?.slice(0, 2).toUpperCase() ??
                (profile.name ?? user.email ?? "H")
                  .slice(0, 2)
                  .toUpperCase()}
            </div>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">Role</dt>
              <dd className="mt-1 text-lg font-semibold">
                {formatRole(profile.role)}
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">Points</dt>
              <dd className="mt-1 text-lg font-semibold">
                {profile.points}
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-8">
          <div>
            <h2 className="text-2xl font-semibold">Explore HuDe</h2>
            <p className="mt-2 text-zinc-600">
              Features available for your current role.
            </p>
          </div>

          <nav
            aria-label="HuDe feature navigation"
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {featureLinksFor(profile.role, profile.email).map((feature) => (
              <Link
                key={feature.href}
                href={feature.href}
                className="group rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100"
              >
                <h3 className="text-lg font-semibold text-zinc-950 group-hover:text-indigo-700">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {feature.description}
                </p>
                <span className="mt-4 inline-block text-sm font-semibold text-indigo-600">
                  Open
                </span>
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}
