import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { OtpSignInForm } from "@/components/auth/otp-sign-in-form";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in | HuDe",
  description: "Sign in to HuDe with your WeThinkCode_ email.",
};

export const instant = false;

export default async function SignInPage() {
  await io();

  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }

  return (
    <main className="min-h-[100svh] bg-zinc-50 px-4 py-6 sm:px-6 sm:py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(32rem,0.9fr)] lg:p-0">
      <section className="mx-auto flex w-full max-w-xl flex-col justify-center lg:max-w-none lg:px-12 xl:px-20">
        <div className="mb-10 flex items-center gap-3 lg:hidden">
          <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            H
          </div>
          <span className="text-xl font-semibold text-zinc-950">HuDe</span>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:max-w-md lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              WeThinkCode_ community
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Sign in to HuDe
            </h1>
            <p className="mt-3 text-base leading-7 text-zinc-600">
              Use your WeThinkCode_ email to receive a secure one-time code.
            </p>
          </div>

          <div className="mt-8">
            <OtpSignInForm />
          </div>
        </div>
      </section>

      <aside className="hidden min-h-screen bg-indigo-600 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-white text-xl font-bold text-indigo-600">
            H
          </div>
          <span className="text-2xl font-semibold">HuDe</span>
        </div>

        <div className="max-w-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-200">
            Learn together
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight xl:text-5xl">
            Get help, share knowledge, and keep progressing.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-indigo-100">
            HuDe brings coding problems, peer tutoring, submissions, and
            community discussion into one place.
          </p>
        </div>

        <p className="text-sm text-indigo-200">
          For WeThinkCode_ students and tutors.
        </p>
      </aside>
    </main>
  );
}
