"use client";

import { useActionState } from "react";

import {
  updateAvatarAction,
  updateCampusAction,
  updateInterestingFactAction,
  updateLinkedinAction,
  updateNameAction,
  type ProfileActionState,
} from "@/app/profile/actions";
import { CampusSelector } from "@/components/profile/campus-selector";
import { AvatarOptions } from "@/components/profile/avatar-options";
import type { CampusKey } from "@/lib/profile/campuses";

const initialState: ProfileActionState = {};

export function ProfileForm({
  name,
  avatarKey,
  campus,
  campusOther,
  linkedinUrl,
  interestingFact,
}: {
  name: string;
  avatarKey: string | null;
  campus: CampusKey | null;
  campusOther: string | null;
  linkedinUrl: string | null;
  interestingFact: string | null;
}) {
  const [nameState, nameAction, namePending] = useActionState(
    updateNameAction,
    initialState,
  );
  const [avatarState, avatarAction, avatarPending] = useActionState(
    updateAvatarAction,
    initialState,
  );
  const [campusState, campusAction, campusPending] = useActionState(
    updateCampusAction,
    initialState,
  );
  const [linkedinState, linkedinAction, linkedinPending] = useActionState(
    updateLinkedinAction,
    initialState,
  );
  const [factState, factAction, factPending] = useActionState(
    updateInterestingFactAction,
    initialState,
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        action={nameAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">Display name</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          This name appears on your HuDe profile and activity.
        </p>

        <label
          htmlFor="name"
          className="mt-6 block text-sm font-medium text-zinc-900"
        >
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={100}
          defaultValue={name}
          autoComplete="nickname"
          aria-invalid={nameState.error ? true : undefined}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />

        <ActionMessage state={nameState} />

        <button
          type="submit"
          disabled={namePending}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {namePending ? "Saving…" : "Save display name"}
        </button>
      </form>

      <form
        action={campusAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">Campus</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Choose the campus you belong to.
        </p>
        <div className="mt-6">
          <CampusSelector campus={campus} campusOther={campusOther} />
        </div>

        <ActionMessage state={campusState} />

        <button
          type="submit"
          disabled={campusPending}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {campusPending ? "Saving…" : "Save campus"}
        </button>
      </form>

      <form
        action={linkedinAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">LinkedIn profile</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Add a link to your LinkedIn profile, or leave it blank.
        </p>

        <label
          htmlFor="linkedinUrl"
          className="mt-6 block text-sm font-medium text-zinc-900"
        >
          Profile URL
        </label>
        <input
          id="linkedinUrl"
          name="linkedinUrl"
          type="url"
          maxLength={2048}
          autoComplete="url"
          defaultValue={linkedinUrl ?? ""}
          placeholder="https://www.linkedin.com/in/your-profile"
          aria-invalid={linkedinState.error ? true : undefined}
          className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />

        <ActionMessage state={linkedinState} />

        <button
          type="submit"
          disabled={linkedinPending}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {linkedinPending ? "Saving…" : "Save LinkedIn profile"}
        </button>
      </form>

      <form
        action={factAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">Interesting fact</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Share one interesting thing about yourself.
        </p>

        <label
          htmlFor="interestingFact"
          className="mt-6 block text-sm font-medium text-zinc-900"
        >
          One fact (optional)
        </label>
        <textarea
          id="interestingFact"
          name="interestingFact"
          rows={3}
          maxLength={200}
          defaultValue={interestingFact ?? ""}
          placeholder="Share something interesting about yourself"
          aria-invalid={factState.error ? true : undefined}
          className="mt-2 w-full resize-y rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
        />
        <p className="mt-2 text-sm text-zinc-500">
          Up to 200 characters. Leave blank to remove it.
        </p>

        <ActionMessage state={factState} />

        <button
          type="submit"
          disabled={factPending}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {factPending ? "Saving…" : "Save interesting fact"}
        </button>
      </form>

      <form
        action={avatarAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">Avatar</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Choose from the available HuDe avatars.
        </p>

        <fieldset className="mt-6">
          <legend className="sr-only">Choose an avatar</legend>
          <AvatarOptions selectedAvatarKey={avatarKey} />
        </fieldset>

        <ActionMessage state={avatarState} />

        <button
          type="submit"
          disabled={avatarPending}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {avatarPending ? "Saving…" : "Save avatar"}
        </button>
      </form>
    </div>
  );
}

function ActionMessage({ state }: { state: ProfileActionState }) {
  if (state.error) {
    return (
      <p
        role="alert"
        aria-live="polite"
        className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        aria-live="polite"
        className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
      >
        {state.success}
      </p>
    );
  }
  return null;
}
