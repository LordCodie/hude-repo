import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { TutorApplicationReviewCard } from "@/components/admin/tutor-application-review-card";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Peer tutor applications | HuDe",
  description: "Review student applications to become peer tutors.",
};

export default async function AdminTutorApplicationsPage() {
  const currentUser = await getSessionUser();
  if (!currentUser) {
    redirect("/sign-in");
  }
  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const applications = await prisma.tutorApplication.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      statement: true,
      createdAt: true,
      applicant: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return (
    <main className="min-h-[100svh] bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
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
            href="/admin"
            className="text-right text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to administration
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Peer tutor applications
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Review each student’s statement. Approval assigns the peer tutor
            role and signs out their existing sessions.
          </p>
        </section>

        {applications.length === 0 ? (
          <section
            role="status"
            className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-10 text-center"
          >
            <h2 className="text-base font-semibold text-zinc-900">
              No applications to review
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              New student applications will appear here.
            </p>
          </section>
        ) : (
          <ul className="mt-8 space-y-4">
            {applications.map((application) => (
              <TutorApplicationReviewCard
                key={application.id}
                application={{
                  id: application.id,
                  applicantName: application.applicant.name,
                  applicantEmail: application.applicant.email,
                  statement: application.statement,
                  createdAt: application.createdAt.toISOString(),
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
