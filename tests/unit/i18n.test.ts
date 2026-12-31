import { describe, expect, it } from "vitest";
import {
  DICTIONARIES,
  LOCALE_COOKIE_NAME,
  formatDigits,
  formatMessage,
  formatNumber,
  getDictionary,
  normalizeLocale,
  toBengaliDigits,
} from "@/lib/i18n/dictionary";

function collectLeafEntries(
  node: unknown,
  prefix = "",
): Array<{ path: string; value: string }> {
  if (typeof node === "string") {
    return [{ path: prefix, value: node }];
  }
  if (!node || typeof node !== "object" || Array.isArray(node)) {
    return [];
  }

  const entries: Array<{ path: string; value: string }> = [];
  for (const [key, child] of Object.entries(node)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    entries.push(...collectLeafEntries(child, nextPath));
  }
  return entries;
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{(\w+)\}/g) ?? [];
  return Array.from(new Set(matches)).sort();
}

const ALLOWED_TECHNICAL_BN_PATHS = new Set<string>([
  "common.brandName",
  "nav.docs",
  "notFound.badge",
  "notFound.code",
  "login.emailPlaceholder",
  "home.supabaseMissingDesc",
  "mapPage.supabaseMissingDesc",
  "dashboard.supabaseMissingDesc",
  "deliveries.supabaseMissingDesc",
  "exchange.supabaseMissingDesc",
  "admin.supabaseMissingDesc",
  "activity.supabaseMissingDesc",
  "activity.tableMissingDesc",
]);

describe("bilingual i18n dictionary, Bengali numerals, and purity (F9)", () => {
  it("normalizes supported locales and falls back to English", () => {
    expect(LOCALE_COOKIE_NAME).toBe("relieflink_lang");
    expect(normalizeLocale(undefined)).toBe("en");
    expect(normalizeLocale(null)).toBe("en");
    expect(normalizeLocale("")).toBe("en");
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("en-US")).toBe("en");
    expect(normalizeLocale("fr")).toBe("en");
    expect(normalizeLocale("bn")).toBe("bn");
    expect(normalizeLocale("bn-BD")).toBe("bn");
    expect(normalizeLocale("BN")).toBe("bn");
  });

  it("converts digits and formats numbers into Bengali numerals in bn mode", () => {
    expect(toBengaliDigits("2026-12-31")).toBe("২০২৬-১২-৩১");
    expect(toBengaliDigits(70)).toBe("৭০");

    expect(formatNumber(1250, "en")).toBe("1,250");
    expect(formatNumber(1250, "bn")).toMatch(/^[১,২৫০]+$/);
    expect(formatNumber(1250, "bn")).not.toMatch(/[0-9]/);

    expect(formatDigits("≥70% · 14d", "en")).toBe("≥70% · 14d");
    expect(formatDigits("≥70%", "bn")).toBe("≥৭০%");
  });

  it("formats template placeholders reliably in both locales", () => {
    expect(
      formatMessage(
        "Showing {shown} of {total} areas",
        { shown: 6, total: 16 },
        "en",
      ),
    ).toBe("Showing 6 of 16 areas");

    expect(
      formatMessage(
        "মোট {total}টির মধ্যে {shown}টি এলাকা",
        { shown: 6, total: 16 },
        "bn",
      ),
    ).toBe("মোট ১৬টির মধ্যে ৬টি এলাকা");

    expect(formatMessage("Keep {unknown}", {}, "en")).toBe("Keep {unknown}");
  });

  it("keeps complete key, non-empty string, and placeholder parity between EN and BN", () => {
    const enEntries = collectLeafEntries(getDictionary("en"));
    const bnEntries = collectLeafEntries(getDictionary("bn"));

    const enMap = new Map(enEntries.map((entry) => [entry.path, entry.value]));
    const bnMap = new Map(bnEntries.map((entry) => [entry.path, entry.value]));

    expect(Array.from(bnMap.keys()).sort()).toEqual(
      Array.from(enMap.keys()).sort(),
    );

    for (const [path, enValue] of enMap.entries()) {
      const bnValue = bnMap.get(path);
      expect(enValue.trim().length, `Empty EN string at ${path}`).toBeGreaterThan(0);
      expect(bnValue, `Missing BN string at ${path}`).toBeDefined();
      expect(
        bnValue?.trim().length ?? 0,
        `Empty BN string at ${path}`,
      ).toBeGreaterThan(0);
      expect(
        extractPlaceholders(bnValue ?? ""),
        `Placeholder mismatch at ${path}`,
      ).toEqual(extractPlaceholders(enValue));
    }
  });

  it("uses pure Bengali script and Bengali digits across DICTIONARIES.bn", () => {
    const bnEntries = collectLeafEntries(DICTIONARIES.bn);

    for (const { path, value } of bnEntries) {
      if (ALLOWED_TECHNICAL_BN_PATHS.has(path)) {
        continue;
      }
      const withoutPlaceholders = value.replace(/\{(\w+)\}/g, "");
      expect(
        withoutPlaceholders,
        `Stray Latin characters found in bn at ${path}: "${value}"`,
      ).not.toMatch(/[A-Za-z]/);
      expect(
        withoutPlaceholders,
        `Stray ASCII digits found in bn at ${path}: "${value}"`,
      ).not.toMatch(/[0-9]/);
    }

    expect(DICTIONARIES.bn.common.brandName).toBe("ReliefLink");
    expect(DICTIONARIES.bn.home.titleLine1).toBe("সঠিক ত্রাণ পৌঁছে দিন");
    expect(DICTIONARIES.bn.home.titleAccent).toBe("বঞ্চিত প্রতিটি গ্রামে।");
  });
});
