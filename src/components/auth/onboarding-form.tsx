"use client";

import { useActionState } from "react";

import {
  completeOnboardingAction,
  type OnboardingState,
} from "@/app/onboarding/actions";
import { CampusSelector } from "@/components/profile/campus-selector";
import { AvatarOptions } from "@/components/profile/avatar-options";

const initialState: OnboardingState = {};

export function OnboardingForm() {
  const [state, action, pending] = useActionState(
    completeOnboardingAction,
    initialState,
  );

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

      <CampusSelector campus={null} campusOther={null} />

      <div>
        <label
          htmlFor="linkedinUrl"
          className="block text-sm font-medium text-zinc-900"
        >
          LinkedIn profile URL (optional)
        </label>
        <input
          id="linkedinUrl"
          name="linkedinUrl"
          type="url"
          maxLength={2048}
          autoComplete="url"
          placeholder="https://www.linkedin.com/in/your-profile"
          aria-describedby="linkedin-help"
          aria-invalid={state.error ? true : undefined}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
        <p id="linkedin-help" className="mt-2 text-sm text-zinc-500">
          Add a link to your LinkedIn profile, or leave this blank.
        </p>
      </div>

      <div>
        <label
          htmlFor="interestingFact"
          className="block text-sm font-medium text-zinc-900"
        >
          One interesting fact about you (optional)
        </label>
        <textarea
          id="interestingFact"
          name="interestingFact"
          rows={3}
          maxLength={200}
          placeholder="Share something interesting about yourself"
          aria-describedby="interesting-fact-help"
          aria-invalid={state.error ? true : undefined}
          className="mt-2 w-full resize-y rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
        <p id="interesting-fact-help" className="mt-2 text-sm text-zinc-500">
          Up to 200 characters. You can leave this blank.
        </p>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-zinc-900">
          Choose an avatar
        </legend>
        <p className="mt-1 text-sm text-zinc-500">
          Choose from the available HuDe avatars.
        </p>
        <AvatarOptions />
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
