import type { Metadata } from "next";
import Link from "next/link";

import { ForumPostList } from "@/components/forum/forum-post-list";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = {
  title: "Community forum | HuDe",
  description: "Browse coding questions and discussions from the HuDe community.",
};

export const instant = false;

export default async function ForumPage() {
  const problems = await prisma.problem.findMany({
    select: {
      id: true,
      title: true,
      difficulty: true,
      archived: true,
    },
    orderBy: { title: "asc" },
  });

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

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              Learn together
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Community forum
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
              Browse questions, share what you are learning, and find
              discussions linked to coding problems.
            </p>
          </div>
          <Link
            href="/forum/new"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
          >
            Create a post
          </Link>
        </section>

        <div className="mt-8">
          <ForumPostList problems={problems} />
        </div>
      </div>
    </main>
  );
}
