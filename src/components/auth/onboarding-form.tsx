"use client";

import { useActionState } from "react";

import {
  completeOnboardingAction,
  type OnboardingState,
} from "@/app/onboarding/actions";
import type { AppRole } from "@/lib/auth/session";

const initialState: OnboardingState = {};

const studentAvatars = [
  { key: "student-blue", label: "Blue", initials: "B" },
  { key: "student-green", label: "Green", initials: "G" },
  { key: "student-purple", label: "Purple", initials: "P" },
] as const;

const tutorAvatars = [
  { key: "tutor-blue", label: "Tutor blue", initials: "TB" },
  { key: "tutor-green", label: "Tutor green", initials: "TG" },
] as const;

export function OnboardingForm({ role }: { role: AppRole }) {
  const [state, action, pending] = useActionState(
    completeOnboardingAction,
    initialState,
  );
  const tutorRole =
    role === "PEER_TUTOR" || role === "LEAD_TUTOR" || role === "ADMIN";
  const avatars = tutorRole
    ? [...studentAvatars, ...tutorAvatars]
    : studentAvatars;

  return (
    <form action={action} className="space-y-7">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-zinc-900"
        >
          Display name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={100}
          autoComplete="nickname"
          placeholder="How should we call you?"
          aria-describedby="name-help"
          aria-invalid={state.error ? true : undefined}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
        <p id="name-help" className="mt-2 text-sm text-zinc-500">
          Use 1–100 characters.
        </p>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-zinc-900">
          Choose an avatar
        </legend>
        <p className="mt-1 text-sm text-zinc-500">
          {tutorRole
            ? "Student and tutor avatars are available for your role."
            : "Student avatars are available for your role."}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {avatars.map((avatar) => (
            <label key={avatar.key} className="cursor-pointer">
              <input
                type="radio"
                name="avatarKey"
                value={avatar.key}
                required
                className="peer sr-only"
              />
              <span className="flex h-full items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-3 text-sm font-medium text-zinc-700 transition hover:border-indigo-300 hover:bg-indigo-50/40 peer-checked:border-indigo-600 peer-checked:bg-indigo-50 peer-checked:text-indigo-900 peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-100">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    avatar.key.startsWith("tutor")
                      ? "bg-indigo-600 text-white"
                      : "bg-zinc-200 text-zinc-700"
                  }`}
                  aria-hidden="true"
                >
                  {avatar.initials}
                </span>
                {avatar.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving…" : "Complete onboarding"}
      </button>
    </form>
  );
}
