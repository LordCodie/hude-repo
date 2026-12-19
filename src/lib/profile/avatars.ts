export const AVATAR_KEYS = [
  "bear",
  "cat",
  "hacker",
  "meerkat",
  "panda-bear",
  "panda",
  "rabbit",
] as const;

export type AvatarKey = (typeof AVATAR_KEYS)[number];

const avatarLabels: Record<AvatarKey, string> = {
  bear: "Bear",
  cat: "Cat",
  hacker: "Hacker",
  meerkat: "Meerkat",
  "panda-bear": "Panda Bear",
  panda: "Panda",
  rabbit: "Rabbit",
};

export const AVATAR_OPTIONS = AVATAR_KEYS.map((key) => ({
  key,
  label: avatarLabels[key],
  src: `/avatars/${key}.png`,
}));

export function getAvatar(avatarKey: string | null | undefined) {
  return AVATAR_OPTIONS.find((avatar) => avatar.key === avatarKey);
}
