import { toBengaliDigits, type Locale } from "@/lib/i18n/dictionary";

const AVATAR_COLORS = ["accent", "success", "warning", "default", "danger"] as const;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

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

/**
 * Formats a YYYY-MM-DD string, ISO timestamp, or Date in Bangladesh DD/MM/YYYY
 * format (converting full timestamps to UTC+6 Asia/Dhaka).
 */
export function formatBdDate(
  value: string | Date | null | undefined,
  locale: Locale = "en",
): string {
  if (value === null || value === undefined) return "";

  let formatted = "";

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";

    const isoMatch = ISO_DATE_RE.exec(trimmed);
    if (isoMatch) {
      formatted = `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    } else {
      const parsed = new Date(trimmed);
      if (Number.isNaN(parsed.getTime())) {
        return locale === "bn" ? toBengaliDigits(trimmed) : trimmed;
      }
      const dhaka = new Date(parsed.getTime() + 6 * 60 * 60 * 1000);
      const dd = String(dhaka.getUTCDate()).padStart(2, "0");
      const mm = String(dhaka.getUTCMonth() + 1).padStart(2, "0");
      const yyyy = dhaka.getUTCFullYear();
      formatted = `${dd}/${mm}/${yyyy}`;
    }
  } else {
    if (Number.isNaN(value.getTime())) return "";
    const dhaka = new Date(value.getTime() + 6 * 60 * 60 * 1000);
    const dd = String(dhaka.getUTCDate()).padStart(2, "0");
    const mm = String(dhaka.getUTCMonth() + 1).padStart(2, "0");
    const yyyy = dhaka.getUTCFullYear();
    formatted = `${dd}/${mm}/${yyyy}`;
  }

  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}
