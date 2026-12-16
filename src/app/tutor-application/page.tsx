import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { TutorApplicationForm } from "@/components/tutor-application/application-form";
import { getSessionUser } from "@/lib/auth/session";
import { isWeThinkCodeStudentEmail } from "@/lib/auth/email";
import { prisma } from "@/lib/db/prisma";

export const instant = false;

export const metadata: Metadata = {
  title: "Apply to become a peer tutor | HuDe",
  description: "Submit an application for administrator review.",
};

export default async function TutorApplicationPage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect("/sign-in");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      email: true,
      role: true,
    },
  });
  if (!user) {
    redirect("/sign-in");
  }

  const latestApplication = await prisma.tutorApplication.findFirst({
    where: { applicantId: sessionUser.id },
    orderBy: { createdAt: "desc" },
    select: {
      status: true,
      createdAt: true,
    },
  });
  const eligible =
    user.role === "STUDENT" &&
    user.email !== null &&
    isWeThinkCodeStudentEmail(user.email);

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
            href="/dashboard"
            className="text-right text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Peer tutor programme
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Apply to become a peer tutor
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Tell us how you can support other students. An administrator will
            review your application; your account stays a student account until
            approval.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
          {latestApplication?.status === "PENDING" ? (
            <div
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 p-4"
            >
              <h2 className="font-semibold text-amber-950">
                Your application is under review
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                Submitted{" "}
                {formatDate(latestApplication.createdAt)}. You can apply again
                if your application is declined.
              </p>
            </div>
          ) : latestApplication?.status === "APPROVED" ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"
            >
              <h2 className="font-semibold text-emerald-950">
                Your application was approved
              </h2>
              <p className="mt-1 text-sm leading-6 text-emerald-900">
                Your account has peer tutor access. Visit your dashboard to
                explore tutor features.
              </p>
            </div>
          ) : eligible ? (
            <>
              {latestApplication?.status === "REJECTED" ? (
                <p className="mb-5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm leading-6 text-zinc-700">
                  Your previous application was not approved. You may submit a
                  new application with an updated statement.
                </p>
              ) : null}
              <TutorApplicationForm />
            </>
          ) : (
            <div
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 p-4"
            >
              <h2 className="font-semibold text-amber-950">
                This application is for current students
              </h2>
              <p className="mt-1 text-sm leading-6 text-amber-900">
                You need a student account using your
                @student.wethinkcode.co.za email address to apply. If you think
                this is a mistake, contact an administrator.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
