"use client";

import NextLink from "next/link";
import { Chip } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  ClipboardCheck,
  Compass,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/Reveal";

interface RoleWorkflowSectionProps {
  isSignedIn: boolean;
}

export function RoleWorkflowSection({
  isSignedIn,
}: RoleWorkflowSectionProps) {
  const { t, formatDigits } = useLanguage();

  const steps = [
    {
      step: "01",
      icon: Compass,
      role: t.home.step1Role,
      title: t.home.step1Title,
      line: t.home.step1Desc,
      surfaceHint: t.home.step1Hint,
      signedInHref: "/map",
      signedOutHref: "/map",
    },
    {
      step: "02",
      icon: ClipboardCheck,
      role: t.home.step2Role,
      title: t.home.step2Title,
      line: t.home.step2Desc,
      surfaceHint: t.home.step2Hint,
      signedInHref: "/deliveries",
      signedOutHref: "/login",
    },
    {
      step: "03",
      icon: Building2,
      role: t.home.step3Role,
      title: t.home.step3Title,
      line: t.home.step3Desc,
      surfaceHint: t.home.step3Hint,
      signedInHref: "/admin",
      signedOutHref: "/login",
    },
  ];

  return (
    <section className="flex flex-col gap-12 sm:gap-16">
      {/* Unified 3-Column Architectural Stepper */}
      <div className="flex flex-col gap-6">
        <FadeIn className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              <UsersRound aria-hidden="true" className="size-3.5" />
              {t.home.workflowEyebrow}
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t.home.workflowTitle}
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted">
            {t.home.workflowSubtitle}
          </p>
        </FadeIn>

        <FadeIn>
          <StaggerContainer className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
            <div className="grid grid-cols-1 divide-y divide-separator md:grid-cols-3 md:divide-x md:divide-y-0">
              {steps.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.step} className="h-full">
                    <div className="flex h-full flex-col justify-between gap-5 p-5 sm:p-8">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                          <Icon aria-hidden="true" className="size-5" />
                        </span>
                        <div className="flex items-center gap-2">
                          <Chip color="accent" size="sm" variant="soft">
                            <Chip.Label>{item.role}</Chip.Label>
                          </Chip>
                          <span className="font-display text-2xl font-extrabold tracking-tight text-muted/35 tabular-nums">
                            {formatDigits(item.step)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted">
                          {item.line}
                        </p>
                      </div>

                      <NextLink
                        href={isSignedIn ? item.signedInHref : item.signedOutHref}
                        className="group flex items-center justify-between border-t border-separator/80 pt-3 text-xs font-medium text-muted transition-colors hover:text-accent"
                      >
                        <span>{item.surfaceHint}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5 text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </NextLink>
                    </div>
                  </StaggerItem>
                );
              })}
            </div>
          </StaggerContainer>
        </FadeIn>
      </div>

      {/* High-Contrast Slate-Teal Closing Band */}
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-[#0e242c] p-5 text-white shadow-sm sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-accent/35 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex max-w-xl flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80">
                <ShieldCheck aria-hidden="true" className="size-4 text-accent" />
                {t.home.closingBadge}
              </span>
              <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.home.closingTitle}
              </h3>
              <p className="text-sm text-white/75">{t.home.closingBody}</p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <NextLink
                href={isSignedIn ? "/dashboard" : "/login"}
                className={`${buttonVariants({ variant: "primary", size: "lg" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
              >
                <span>
                  {isSignedIn
                    ? t.home.closingSignedInCta
                    : t.home.closingSignedOutCta}
                </span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </NextLink>
              <NextLink
                href="/docs"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20 sm:w-auto"
              >
                <BookOpen aria-hidden="true" className="size-4" />
                <span>{t.home.closingDocsCta}</span>
              </NextLink>
            </div>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
