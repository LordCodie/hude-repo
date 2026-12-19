"use client";

import Image from "next/image";

import { AVATAR_OPTIONS } from "@/lib/profile/avatars";

export function AvatarOptions({
  selectedAvatarKey,
}: {
  selectedAvatarKey?: string | null;
}) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {AVATAR_OPTIONS.map((avatar) => (
        <label key={avatar.key} className="cursor-pointer">
          <input
            type="radio"
            name="avatarKey"
            value={avatar.key}
            required
            defaultChecked={selectedAvatarKey === avatar.key}
            className="peer sr-only"
          />
          <span className="flex h-full flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-3 text-sm font-medium text-zinc-700 transition hover:border-indigo-300 hover:bg-indigo-50/40 peer-checked:border-indigo-600 peer-checked:bg-indigo-50 peer-checked:text-indigo-900 peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-100">
            <Image
              src={avatar.src}
              alt=""
              width={64}
              height={64}
              className="size-16 rounded-full object-cover"
            />
            <span>{avatar.label}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
