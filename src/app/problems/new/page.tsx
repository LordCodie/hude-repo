import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ProblemCreateForm } from "@/components/problems/problem-create-form";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create a problem | HuDe",
  description: "Create a coding problem for HuDe students.",
};

export const instant = false;

export default async function NewProblemPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }
  if (
    user.role !== "PEER_TUTOR" &&
    user.role !== "LEAD_TUTOR" &&
    user.role !== "ADMIN"
  ) {
    redirect("/dashboard");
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
          <Link
            href="/problems"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            All problems
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Tutor tools
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Create a coding problem
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Add a clear challenge, starter code, and hidden Pytest tests.
            Hidden tests are never shown to students.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <ProblemCreateForm />
        </section>
      </div>
    </main>
  );
}
