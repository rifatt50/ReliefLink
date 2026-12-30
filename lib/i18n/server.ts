import "server-only";
import { cookies } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  formatDigits,
  formatNumber,
  getDictionary,
  normalizeLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n/dictionary";

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
}

export async function getServerI18n(): Promise<{
  locale: Locale;
  t: Dictionary;
  formatNumber: (value: number) => string;
  formatDigits: (value: string | number) => string;
}> {
  const locale = await getRequestLocale();
  return {
    locale,
    t: getDictionary(locale),
    formatNumber: (value: number) => formatNumber(value, locale),
    formatDigits: (value: string | number) => formatDigits(value, locale),
  };
}
