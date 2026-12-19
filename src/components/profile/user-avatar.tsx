import Image from "next/image";

import { getAvatar } from "@/lib/profile/avatars";

export function UserAvatar({
  avatarKey,
  displayName,
}: {
  avatarKey: string | null;
  displayName: string;
}) {
  const avatar = getAvatar(avatarKey);
  if (!avatar) {
    return (
      <div
        className="flex size-16 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700"
        aria-hidden="true"
      >
        {displayName.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <Image
      src={avatar.src}
      alt={`${displayName}'s avatar`}
      width={64}
      height={64}
      className="size-16 shrink-0 rounded-full object-cover"
    />
  );
}
