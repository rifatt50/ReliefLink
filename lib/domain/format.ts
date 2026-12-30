const AVATAR_COLORS = ["accent", "success", "warning", "default", "danger"] as const;

export type AvatarColorToken = (typeof AVATAR_COLORS)[number];

/** Extracts up to 2 uppercase initials from a person or organization name. */
export function getInitials(name: string): string {
  const words = name
    .replace(/&/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "RL";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0] ?? ""}${words[1]![0] ?? ""}`.toUpperCase();
}

/** Picks a deterministic HeroUI Avatar color token by list index. */
export function getAvatarColor(index: number): AvatarColorToken {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]!;
}
