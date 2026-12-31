"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import NextLink from "next/link";
import { Alert } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Database,
  Info,
  KeyRound,
  Layers,
  LogIn,
  MapPin,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { Dictionary } from "@/lib/i18n/dictionary";

export type DocsSectionKey =
  | "navOverview"
  | "navCredentials"
  | "navFeatures"
  | "navArchitecture"
  | "navSetup"
  | "navSyntheticData"
  | "navDisclosures"
  | "navLimitations";

export type DocsSectionIcon =
  | "compass"
  | "key"
  | "sparkles"
  | "shield"
  | "terminal"
  | "database"
  | "layers"
  | "alert";

export interface DocsSectionNavItem {
  id: string;
  key: DocsSectionKey;
  icon: DocsSectionIcon;
}

interface DocsShellProps {
  sections: DocsSectionNavItem[];
  dashboardHref: string | null;
  children: ReactNode;
}

const SECTION_ICONS: Record<DocsSectionIcon, typeof Compass> = {
  compass: Compass,
  key: KeyRound,
  sparkles: Sparkles,
  shield: ShieldCheck,
  terminal: Terminal,
  database: Database,
  layers: Layers,
  alert: AlertTriangle,
};

function getSectionLabel(
  docsPage: Dictionary["docsPage"],
  key: DocsSectionKey,
): string {
  return docsPage[key];
}

export function DocsShell({
  sections,
  dashboardHref,
  children,
}: DocsShellProps) {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string>(
    sections[0]?.id ?? "overview",
  );

  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) {
      return;
    }

    const targets = sections
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );

        if (visible.length > 0 && visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -62% 0px",
        threshold: [0, 0.2, 0.6],
      },
    );

    for (const el of targets) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [sections]);

  function handleNavClick(
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) {
    const target = document.getElementById(sectionId);
    if (!target) {
      return;
    }
    event.preventDefault();
    setActiveId(sectionId);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
  }

  const portalLabel =
    dashboardHref === "/admin" ? t.nav.adminDashboard : t.nav.dashboard;

  return (
    <div className="flex min-w-0 w-full flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
      {/* Mobile / Tablet Sticky Horizontal Section Pills */}
      <nav
        aria-label={t.docsPage.tocHeading}
        className="sticky top-[3.55rem] z-20 w-full max-w-full overflow-hidden border-b border-separator/80 bg-background/92 py-2.5 backdrop-blur-md lg:hidden"
      >
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {sections.map((section) => {
            const Icon = SECTION_ICONS[section.icon];
            const isActive = activeId === section.id;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={(e) => handleNavClick(e, section.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                  isActive
                    ? "border-accent bg-accent text-accent-foreground shadow-2xs"
                    : "border-border bg-surface text-muted hover:border-accent/40 hover:text-foreground"
                }`}
              >
                <Icon aria-hidden="true" className="size-3.5" />
                <span>{getSectionLabel(t.docsPage, section.key)}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sticky Left Table of Contents */}
      <aside className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-separator/80 pb-3">
            <BookOpen aria-hidden="true" className="size-4 text-accent" />
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              {t.docsPage.tocHeading}
            </span>
          </div>

          <nav
            aria-label={t.docsPage.tocHeading}
            className="flex flex-col gap-1"
          >
            {sections.map((section) => {
              const Icon = SECTION_ICONS[section.icon];
              const isActive = activeId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleNavClick(e, section.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-accent/10 font-semibold text-accent"
                      : "font-medium text-muted hover:bg-surface-secondary hover:text-foreground"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">
                    {getSectionLabel(t.docsPage, section.key)}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="flex flex-col gap-2 border-t border-separator/80 pt-3">
            <NextLink
              href={dashboardHref ?? "/login"}
              className={`${buttonVariants({ size: "sm", variant: "primary" })} w-full justify-center`}
            >
              <LogIn aria-hidden="true" className="size-3.5" />
              <span>
                {dashboardHref ? portalLabel : t.docsPage.openSignInBtn}
              </span>
            </NextLink>
            <NextLink
              href="/map"
              className={`${buttonVariants({ size: "sm", variant: "secondary" })} w-full justify-center`}
            >
              <MapPin aria-hidden="true" className="size-3.5" />
              <span>{t.docsPage.openMapBtn}</span>
            </NextLink>
          </div>
        </div>
      </aside>

      {/* Main Content Stream */}
      <div className="flex min-w-0 w-full flex-col gap-6 sm:gap-7 lg:col-span-9">
        <Alert status="accent" className="w-full max-w-full rounded-2xl">
          <Alert.Indicator>
            <Info aria-hidden="true" className="size-4" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Description className="text-sm leading-relaxed">
              {t.docsPage.englishSpecNotice}
            </Alert.Description>
          </Alert.Content>
        </Alert>

        {children}
      </div>
    </div>
  );
}
