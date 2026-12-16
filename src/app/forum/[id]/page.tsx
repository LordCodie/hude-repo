import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ForumPostDetail } from "@/components/forum/forum-post-detail";
import { getSessionUser } from "@/lib/auth/session";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Forum discussion | HuDe",
  description: "Read a community discussion and share a helpful reply.",
};

export const instant = false;

type ForumPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ForumPostPage({
  params,
}: ForumPostPageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

  const user = await getSessionUser();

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
            href="/forum"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to forum
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/forum"
            className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            All discussions
          </Link>
          <Link
            href="/forum/new"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Start a discussion
          </Link>
        </div>
        <ForumPostDetail
          key={parsed.data.id}
          postId={parsed.data.id}
          currentUser={
            user
              ? { id: user.id, name: user.name, role: user.role }
              : null
          }
        />
      </div>
    </main>
  );
}
