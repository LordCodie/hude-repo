import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { RoleUpdateForm } from "@/components/admin/role-update-form";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { idParamSchema } from "@/lib/validations/params";

export const metadata: Metadata = {
  title: "Manage user role | HuDe",
  description: "Review and update a HuDe user's role.",
};

export const instant = false;

type UserRolePageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserRolePage({
  params,
}: UserRolePageProps) {
  const { id } = await params;
  const parsed = idParamSchema.safeParse({ id });
  if (!parsed.success) {
    notFound();
  }

  const currentUser = await getSessionUser();
  if (!currentUser) {
    redirect("/sign-in");
  }
  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: parsed.data.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
  if (!targetUser) {
    notFound();
  }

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
            Back to user management
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section>
          <p className="text-sm font-semibold text-indigo-600">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Manage user role
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            Review this account’s current access and assign the role that
            matches its responsibilities.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="border-b border-zinc-200 pb-6">
            <p className="text-sm font-medium text-zinc-500">Selected user</p>
            <h2 className="mt-2 break-words text-xl font-semibold text-zinc-950">
              {targetUser.name ?? targetUser.email ?? "HuDe user"}
            </h2>
            {targetUser.email ? (
              <p className="mt-1 break-all text-sm text-zinc-600">
                {targetUser.email}
              </p>
            ) : null}
          </div>

          <div className="pt-6">
            <RoleUpdateForm
              userId={targetUser.id}
              currentRole={targetUser.role}
              isCurrentUser={targetUser.id === currentUser.id}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
