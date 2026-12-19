import { BrandLogo } from "@/components/brand/brand-logo";

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { signOutAction } from "@/app/dashboard/actions";
import { UserAvatar } from "@/components/profile/user-avatar";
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
  actionLabel: string;
  icon: FeatureIconName;
};

type FeatureIconName =
  | "code"
  | "submissions"
  | "leaderboard"
  | "forum"
  | "profile"
  | "contributions"
  | "log-session"
  | "create-problem"
  | "administration"
  | "tutor-application";

const commonFeatures: FeatureLink[] = [
  {
    href: "/problems",
    title: "Problems",
    description:
      "Explore coding challenges, read what each problem asks you to do, and submit solutions for evaluation. Use the exercises to practice problem-solving and strengthen your coding skills.",
    actionLabel: "Browse challenges",
    icon: "code",
  },
  {
    href: "/submissions",
    title: "My submissions",
    description:
      "Review previous solution attempts, their grading status, scores, and feedback. Open a submission to revisit the code you sent and see its results.",
    actionLabel: "Review submissions",
    icon: "submissions",
  },
  {
    href: "/leaderboard",
    title: "Leaderboard",
    description:
      "Compare your points with other learners and tutors, and see how rankings change across the available time periods.",
    actionLabel: "View rankings",
    icon: "leaderboard",
  },
  {
    href: "/forum",
    title: "Forum",
    description:
      "Start a coding discussion, ask for help, or share what you have learned. Read community replies and contribute to existing conversations.",
    actionLabel: "Join the discussion",
    icon: "forum",
  },
  {
    href: "/profile",
    title: "Profile",
    description:
      "Manage your display name, avatar, campus, and other profile details. This is the identity other HuDe members see around the community.",
    actionLabel: "View profile",
    icon: "profile",
  },
];

const tutorFeatures: FeatureLink[] = [
  {
    href: "/contributions",
    title: "Contributions",
    description:
      "Browse tutoring sessions recorded on HuDe and review each log's learner, session details, and supporting information. Keep your peer-learning activity organized in one place.",
    actionLabel: "Review sessions",
    icon: "contributions",
  },
  {
    href: "/contributions/new",
    title: "Log tutoring",
    description:
      "Record who you helped, what you worked on, when the session happened, and how long it lasted. Add evidence details for your records; HuDe does not approve tutoring logs.",
    actionLabel: "Log a session",
    icon: "log-session",
  },
  {
    href: "/problems/new",
    title: "Create a problem",
    description:
      "Create a coding challenge for other learners. Provide the problem statement and the information they need to understand and submit a solution.",
    actionLabel: "Create a challenge",
    icon: "create-problem",
  },
];

const adminFeatures: FeatureLink[] = [
  {
    href: "/admin",
    title: "Administration",
    description:
      "Find HuDe user accounts and manage their roles. Use these controls to keep account access aligned with each member’s responsibilities.",
    actionLabel: "Manage accounts",
    icon: "administration",
  },
];

const studentFeature: FeatureLink = {
  href: "/tutor-application",
  title: "Apply to tutor",
  description:
    "Apply to support other students as a peer tutor. Share your application for the administrators to review and help grow the learning community.",
  actionLabel: "Start application",
  icon: "tutor-application",
};

function FeatureIcon({ name }: { name: FeatureIconName }) {
  const paths = {
    code: (
      <>
        <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-12-2 16" />
      </>
    ),
    submissions: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4.5h6M8 12l2 2 4-4m-6 7h8" />
      </>
    ),
    leaderboard: (
      <>
        <path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm0 2H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 1v5m-4 3h8m-7-3h6" />
      </>
    ),
    forum: (
      <>
        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4-.9L3 21l1.9-5.5a8.8 8.8 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
    contributions: (
      <>
        <path d="M8 12H5a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h4l3 2 3-2h2a3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3h-3" />
        <path d="m8 12 3 3a2 2 0 0 0 3-3l-2-2a3 3 0 0 0-4 0l-2 2m9 1h2" />
      </>
    ),
    "log-session": (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18m-9 3v6m-3-3h6" />
      </>
    ),
    "create-problem": (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6m-8 4v6m-3-3h6" />
      </>
    ),
    administration: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    "tutor-application": (
      <>
        <path d="m22 10-10-5-10 5 10 5 10-5Zm-16 2v5c3.5 3 8.5 3 12 0v-5m4-2v7" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0 text-[#5eb1bf]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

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
    <main className="min-h-[100svh] bg-[#042a2b] text-[#fcfcfc]">
      <header className="border-b border-[#315153] bg-[#082f31]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-4 focus:ring-[#54f2f2]"
          >
            <BrandLogo />
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-lg border border-[#5eb1bf] bg-[#082f31] px-4 py-2 text-sm font-semibold text-[#fcfcfc] transition hover:bg-[#0d393b] focus:outline-none focus:ring-4 focus:ring-[#54f2f2]"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="rounded-2xl border border-[#315153] bg-[#082f31]/90 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex rounded-full bg-[#54f2f2] px-3 py-1 text-sm font-semibold text-[#042a2b]">
                Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#fcfcfc] sm:text-4xl">
                Welcome, {profile.name ?? user.email ?? "student"}.
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[#d8e5e5]">
                Continue learning, submit solutions, and connect with the
                WeThinkCode_ community.
              </p>
            </div>

            <UserAvatar
              avatarKey={profile.avatarKey}
              displayName={profile.name ?? user.email ?? "HuDe user"}
            />
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#315153] bg-[#0d393b]/95 p-4">
              <dt className="text-sm font-medium text-[#a7c0c2]">Role</dt>
              <dd className="mt-1 text-lg font-semibold text-[#fcfcfc]">
                {formatRole(profile.role)}
              </dd>
            </div>
            <div className="rounded-xl border border-[#315153] bg-[#0d393b]/95 p-4">
              <dt className="text-sm font-medium text-[#a7c0c2]">Points</dt>
              <dd className="mt-1 text-lg font-semibold text-[#fcfcfc]">
                {profile.points}
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-8">
          <div>
            <h2 className="text-2xl font-semibold text-[#fcfcfc]">
              Explore HuDe
            </h2>
            <p className="mt-2 text-[#d8e5e5]">
              Features available for your current role.
            </p>
          </div>

          <nav
            aria-label="HuDe feature navigation"
            className="mt-5 grid gap-4"
          >
            {featureLinksFor(profile.role, profile.email).map((feature) => (
              <Link
                key={feature.href}
                href={feature.href}
                title={feature.actionLabel}
                className="group w-full rounded-2xl border border-[#315153] bg-[#082f31]/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#5eb1bf] hover:bg-[#0d393b]/95 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#54f2f2]"
              >
                <h3 className="text-lg font-semibold text-[#fcfcfc] group-hover:text-[#54f2f2]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#d8e5e5]">
                  {feature.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#54f2f2]">
                  <FeatureIcon name={feature.icon} />
                  {feature.actionLabel}
                </span>
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </main>
  );
}
