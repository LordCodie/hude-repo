import { BrandLogo } from "@/components/brand/brand-logo";

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ForumPostCreateForm } from "@/components/forum/forum-post-create-form";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Create a forum post | HuDe",
  description: "Start a coding discussion with the HuDe community.",
};

export const instant = false;

type NewForumPostPageProps = {
  searchParams: Promise<{ problemId?: string | string[] }>;
};

export default async function NewForumPostPage({
  searchParams,
}: NewForumPostPageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
  }

  const { problemId: rawProblemId } = await searchParams;
  const parsedProblemId =
    typeof rawProblemId === "string"
      ? idParamSchema.safeParse({ id: rawProblemId })
      : undefined;
  let selectedProblemId = parsedProblemId?.success
    ? parsedProblemId.data.id
    : undefined;
  const problems = await prisma.problem.findMany({
    where: { archived: false },
    select: {
      id: true,
      title: true,
      difficulty: true,
    },
    orderBy: { title: "asc" },
  });
  if (
    selectedProblemId &&
    !problems.some((problem) => problem.id === selectedProblemId)
  ) {
    const selectedProblem = await prisma.problem.findUnique({
      where: { id: selectedProblemId },
      select: {
        id: true,
        title: true,
        difficulty: true,
      },
    });
    if (selectedProblem) {
      problems.push(selectedProblem);
    } else {
      selectedProblemId = undefined;
    }
  }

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
            href="/forum"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to forum
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Community forum
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Start a discussion
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Ask a question or share what you are learning. A problem link is
            optional, and your post will be visible to the community.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <ForumPostCreateForm
            problems={problems}
            selectedProblemId={selectedProblemId}
          />
        </section>
      </div>
    </main>
  );
}
