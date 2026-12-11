"use client";

import { useActionState } from "react";

import {
  completeOnboardingAction,
  type OnboardingState,
} from "@/app/onboarding/actions";
import type { AppRole } from "@/lib/auth/session";

const initialState: OnboardingState = {};

export function OnboardingForm({ role }: { role: AppRole }) {
  const [state, action, pending] = useActionState(
    completeOnboardingAction,
    initialState,
  );
  const tutorRole =
    role === "PEER_TUTOR" || role === "LEAD_TUTOR" || role === "ADMIN";

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Display name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={100}
          className="mt-2 w-full rounded-md border border-zinc-300 px-3 py-2"
        />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Choose an avatar</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {["student-blue", "student-green", "student-purple"].map(
            (avatarKey) => (
              <label
                key={avatarKey}
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
              >
                <input
                  type="radio"
                  name="avatarKey"
                  value={avatarKey}
                  required
                  className="mr-2"
                />
                {avatarKey}
              </label>
            ),
          )}
          {tutorRole
            ? ["tutor-blue", "tutor-green"].map((avatarKey) => (
                <label
                  key={avatarKey}
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
                >
                  <input
                    type="radio"
                    name="avatarKey"
                    value={avatarKey}
                    className="mr-2"
                  />
                  {avatarKey}
                </label>
              ))
            : null}
        </div>
      </fieldset>
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Complete onboarding"}
      </button>
    </form>
  );
}
