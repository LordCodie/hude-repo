import { BrandLogo } from "@/components/brand/brand-logo";

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/profile/profile-form";
import { UserAvatar } from "@/components/profile/user-avatar";
import { requireSessionUser } from "@/lib/auth/require-session";
import { getCampusLabel } from "@/lib/profile/campuses";
import { getProfile } from "@/lib/services/profile.service";

export const metadata: Metadata = {
  title: "Profile | HuDe",
  description: "View and update your HuDe profile.",
};

export const instant = false;

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function ProfilePage() {
  const user = await requireSessionUser();
  let profile;
  try {
    profile = await getProfile(user.id);
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AppError" &&
      "status" in error &&
      error.status === 404
    ) {
      redirect("/sign-in");
    }
    throw error;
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
            href="/dashboard"
            className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-indigo-600">
                Profile
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                {profile.name ?? profile.email ?? "HuDe user"}
              </h1>
              <p className="mt-3 text-sm text-zinc-600">
                {profile.email}
              </p>
            </div>

            <UserAvatar
              avatarKey={profile.avatarKey}
              displayName={profile.name ?? profile.email ?? "HuDe user"}
            />
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">Role</dt>
              <dd className="mt-1 text-lg font-semibold">
                {formatRole(profile.role)}
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">Points</dt>
              <dd className="mt-1 text-lg font-semibold">
                {profile.points}
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">Campus</dt>
              <dd className="mt-1 text-lg font-semibold">
                {getCampusLabel(profile.campus, profile.campusOther) ??
                  "Not selected"}
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">
                LinkedIn profile
              </dt>
              <dd className="mt-1 text-lg font-semibold">
                {profile.linkedinUrl ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 underline underline-offset-2 hover:text-indigo-700"
                  >
                    View LinkedIn profile
                  </a>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <dt className="text-sm font-medium text-zinc-500">
                Interesting fact
              </dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-lg font-semibold">
                {profile.interestingFact ?? "Not provided"}
              </dd>
            </div>
          </dl>
        </section>

        <div className="mt-8">
          <ProfileForm
            name={profile.name ?? ""}
            avatarKey={profile.avatarKey}
            campus={profile.campus}
            campusOther={profile.campusOther}
            linkedinUrl={profile.linkedinUrl}
            interestingFact={profile.interestingFact}
          />
        </div>
      </div>
    </main>
  );
}
