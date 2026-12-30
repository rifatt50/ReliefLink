"use client";

import { useLanguage } from "@/components/i18n/LanguageProvider";

interface LanguageToggleProps {
  className?: string;
  size?: "sm" | "md";
}

export function LanguageToggle({
  className = "",
  size = "sm",
}: LanguageToggleProps) {
  const { locale, t, setLocale } = useLanguage();

  const btnPadding =
    size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";

  return (
    <div
      role="group"
      aria-label={t.nav.languageToggleAria}
      className={`inline-flex items-center rounded-full border border-separator bg-surface/90 p-0.5 shadow-xs backdrop-blur-sm ${className}`}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-label={t.nav.switchToEnAria}
        aria-pressed={locale === "en"}
        className={`rounded-full font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${btnPadding} ${
          locale === "en"
            ? "bg-accent text-accent-foreground shadow-xs"
            : "text-muted hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        aria-label={t.nav.switchToBnAria}
        aria-pressed={locale === "bn"}
        className={`rounded-full font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${btnPadding} ${
          locale === "bn"
            ? "bg-accent text-accent-foreground shadow-xs"
            : "text-muted hover:text-foreground"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
