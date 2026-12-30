"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  DICTIONARIES,
  LOCALE_COOKIE_NAME,
  formatDigits,
  formatNumber,
  type Dictionary,
  type Locale,
} from "@/lib/i18n/dictionary";

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  formatNumber: (value: number) => string;
  formatDigits: (value: string | number) => string;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  t: DICTIONARIES.en,
  formatNumber: (value: number) => formatNumber(value, "en"),
  formatDigits: (value: string | number) => formatDigits(value, "en"),
  setLocale: () => {},
  toggleLocale: () => {},
});

interface LanguageProviderProps {
  initialLocale: Locale;
  children: ReactNode;
}

export function LanguageProvider({
  initialLocale,
  children,
}: LanguageProviderProps) {
  const router = useRouter();
  const [override, setOverride] = useState<{
    base: Locale;
    value: Locale;
  } | null>(null);

  const locale =
    override && override.base === initialLocale ? override.value : initialLocale;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setOverride({ base: initialLocale, value: next });
      if (typeof document !== "undefined") {
        document.documentElement.lang = next;
        document.cookie = `${LOCALE_COOKIE_NAME}=${next}; max-age=31536000; path=/; SameSite=Lax`;
      }
      router.refresh();
    },
    [initialLocale, locale, router],
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "bn" : "en");
  }, [locale, setLocale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      t: DICTIONARIES[locale],
      formatNumber: (n: number) => formatNumber(n, locale),
      formatDigits: (v: string | number) => formatDigits(v, locale),
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, toggleLocale],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
