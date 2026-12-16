import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ForumPostEditForm } from "@/components/forum/forum-post-edit-form";
import { getSessionUser } from "@/lib/auth/session";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Edit forum post | HuDe",
  description: "Update or delete your HuDe forum post.",
};

export const instant = false;

type ForumPostEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ForumPostEditPage({
  params,
}: ForumPostEditPageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/sign-in");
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
            href={`/forum/${encodeURIComponent(parsed.data.id)}`}
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Back to discussion
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Community forum
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Edit your post
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Make your question or explanation clearer. Changes are shared with
            everyone in the discussion.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
          <ForumPostEditForm
            key={parsed.data.id}
            postId={parsed.data.id}
            currentUser={{ id: user.id, role: user.role }}
          />
        </section>
      </div>
    </main>
  );
}
