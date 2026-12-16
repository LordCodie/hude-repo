import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ProblemEditForm } from "@/components/problems/problem-edit-form";
import { getSessionUser } from "@/lib/auth/session";
import { getProblemDetail } from "@/lib/services/problem.service";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Edit problem | HuDe",
  description: "Update or archive a HuDe coding problem.",
};

export const instant = false;

type EditProblemPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProblemPage({
  params,
}: EditProblemPageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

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

  const problem = await getProblemDetail(parsed.data.id);
  if (!problem) {
    notFound();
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
            href={`/problems/${problem.id}`}
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            View problem
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Tutor tools
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Edit problem
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Update the challenge details or archive it. Archiving keeps
            submission history intact.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <ProblemEditForm
            problemId={problem.id}
            title={problem.title}
            description={problem.description}
            starterCode={problem.starterCode}
            difficulty={problem.difficulty}
            pointValue={problem.pointValue}
            archived={problem.archived}
          />
        </section>
      </div>
    </main>
  );
}
