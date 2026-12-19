import { BrandLogo } from "@/components/brand/brand-logo";

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ContributionList } from "@/components/contributions/contribution-list";
import { ContributionSheetDownloads } from "@/components/contributions/contribution-sheet-downloads";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = {
  title: "Tutoring contributions | HuDe",
  description: "View tutoring assistance logs and supervisor instructions.",
};

export const instant = false;

export default async function ContributionsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }

  const canViewAllLogs = user.role === "LEAD_TUTOR" || user.role === "ADMIN";
  const isTutor =
    user.role === "PEER_TUTOR" ||
    user.role === "LEAD_TUTOR" ||
    user.role === "ADMIN";
  const [students, tutors, problems, latestSheetLog] = await Promise.all([
    user.role === "PEER_TUTOR" || canViewAllLogs
      ? prisma.user.findMany({
          where: { role: "STUDENT" },
          select: { id: true, name: true, email: true },
          orderBy: [{ name: "asc" }, { email: "asc" }],
        })
      : Promise.resolve([]),
    user.role === "STUDENT" || canViewAllLogs
      ? prisma.user.findMany({
          where: {
            role: { in: ["PEER_TUTOR", "LEAD_TUTOR", "ADMIN"] },
          },
          select: { id: true, name: true, email: true },
          orderBy: [{ name: "asc" }, { email: "asc" }],
        })
      : Promise.resolve([]),
    prisma.problem.findMany({
      select: {
        id: true,
        title: true,
        difficulty: true,
        archived: true,
      },
      orderBy: { title: "asc" },
    }),
    isTutor
      ? prisma.contributionLog.findFirst({
          where: {
            tutorId: user.id,
            sessionDate: { not: null },
            timeIn: { not: null },
            timeOut: { not: null },
          },
          orderBy: [{ sessionDate: "desc" }, { timeIn: "desc" }],
          select: { sessionDate: true },
        })
      : Promise.resolve(null),
  ]);
  const currentMonth = new Intl.DateTimeFormat("en-CA", {
    month: "2-digit",
    year: "numeric",
    timeZone: "Africa/Johannesburg",
  }).format(new Date());
  const latestMonth = latestSheetLog?.sessionDate?.toISOString().slice(0, 7);

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            <BrandLogo />
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              Peer tutoring
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Contribution logs
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
              {canViewAllLogs
                ? "View tutoring logs across the community."
                : user.role === "PEER_TUTOR"
                  ? "Track the tutoring assistance you have logged."
                  : "View tutoring logs submitted for you."}
            </p>
          </div>

          {isTutor ? (
            <Link
              href="/contributions/new"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
            >
              Log tutoring
            </Link>
          ) : null}
        </section>

        <aside className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
          HuDe records tutoring logs but does not approve them. Tutors must send
          their official log sheets directly to their supervisors; only IDC may
          approve a contribution log.
        </aside>

        {isTutor ? (
          <ContributionSheetDownloads
            currentMonth={currentMonth}
            latestMonth={latestMonth}
          />
        ) : null}

        <div className="mt-8">
          <ContributionList
            currentUserId={user.id}
            role={user.role}
            students={students}
            tutors={tutors}
            problems={problems}
          />
        </div>
      </div>
    </main>
  );
}
