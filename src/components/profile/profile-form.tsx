"use client";

import { useActionState } from "react";

import {
  updateAvatarAction,
  updateNameAction,
  type ProfileActionState,
} from "@/app/profile/actions";
import type { AppRole } from "@/lib/auth/session";

const initialState: ProfileActionState = {};

const studentAvatars = [
  { key: "student-blue", label: "Blue", initials: "B" },
  { key: "student-green", label: "Green", initials: "G" },
  { key: "student-purple", label: "Purple", initials: "P" },
] as const;

const tutorAvatars = [
  { key: "tutor-blue", label: "Tutor blue", initials: "TB" },
  { key: "tutor-green", label: "Tutor green", initials: "TG" },
] as const;

export function ProfileForm({
  name,
  avatarKey,
  role,
}: {
  name: string;
  avatarKey: string | null;
  role: AppRole;
}) {
  const [nameState, nameAction, namePending] = useActionState(
    updateNameAction,
    initialState,
  );
  const [avatarState, avatarAction, avatarPending] = useActionState(
    updateAvatarAction,
    initialState,
  );
  const tutorRole =
    role === "PEER_TUTOR" || role === "LEAD_TUTOR" || role === "ADMIN";
  const avatars = tutorRole
    ? [...studentAvatars, ...tutorAvatars]
    : studentAvatars;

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
        action={avatarAction}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-xl font-semibold">Avatar</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {tutorRole
            ? "Student and tutor avatars are available for your role."
            : "Student avatars are available for your role."}
        </p>

        <fieldset className="mt-6">
          <legend className="sr-only">Choose an avatar</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {avatars.map((avatar) => (
              <label key={avatar.key} className="cursor-pointer">
                <input
                  type="radio"
                  name="avatarKey"
                  value={avatar.key}
                  required
                  defaultChecked={avatarKey === avatar.key}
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
