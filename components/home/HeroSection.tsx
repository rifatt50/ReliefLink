"use client";

import Image from "next/image";
import NextLink from "next/link";
import { Avatar, AvatarGroup, Chip } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  LogIn,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getOrganizationAvatarUrl } from "@/lib/domain/avatars";
import { getAvatarColor, getInitials } from "@/lib/domain/format";
import type { PublicDashboardStats } from "@/lib/domain/types";
import type { PartnerOrganizationSummary } from "@/lib/services/coverage";

interface HeroSectionProps {
  stats: PublicDashboardStats;
  areasCount: number;
  organizations: PartnerOrganizationSummary[];
  isSignedIn: boolean;
}

const EASE_OUT_CUBIC = [0.22, 1, 0.36, 1] as const;

export function HeroSection({
  stats,
  areasCount,
  organizations,
  isSignedIn,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { locale, t, formatNumber, formatDigits } = useLanguage();

  return (
    <section className="relative pt-2 pb-4 sm:pt-8 sm:pb-8">
      <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-12">
        {/* Open-Canvas Left Column */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-6 lg:col-span-6"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          transition={{ duration: 0.5, ease: EASE_OUT_CUBIC }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <Chip color="accent" size="sm" variant="soft">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              <Chip.Label>{t.home.eyebrow}</Chip.Label>
            </Chip>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/85 px-2.5 py-0.5 text-xs font-medium text-muted backdrop-blur-xs">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-success"
              />
              {t.home.liveStatusPill}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <h1
              className={`font-display text-[2rem] font-extrabold text-foreground sm:text-5xl lg:text-[3.4rem] ${
                locale === "bn"
                  ? "leading-[1.24] tracking-normal"
                  : "leading-[1.06] tracking-[-0.035em]"
              }`}
            >
              {t.home.titleLine1}{" "}
              <span className="block bg-gradient-to-r from-accent to-[#0ea5a4] bg-clip-text text-transparent">
                {t.home.titleAccent}
              </span>
            </h1>

            <p
              className="border-s-2 border-accent/50 ps-3 font-bengali text-base font-medium text-foreground/85 sm:text-lg"
              lang="bn"
            >
              {t.home.heroTagline}
            </p>
          </div>

          <p className="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            {t.home.subtitle}
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <NextLink
              href="/map"
              className={`${buttonVariants({ variant: "primary", size: "lg" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
            >
              <MapPin aria-hidden="true" className="size-4" />
              <span>{t.home.primaryCta}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </NextLink>
            <NextLink
              href={isSignedIn ? "/deliveries" : "/login"}
              className={`${buttonVariants({ variant: "secondary", size: "lg" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
            >
              {isSignedIn ? (
                <Truck aria-hidden="true" className="size-4" />
              ) : (
                <LogIn aria-hidden="true" className="size-4" />
              )}
              <span>{isSignedIn ? t.home.signedInCta : t.home.secondaryCta}</span>
            </NextLink>
          </div>

          {/* Partner Emblem AvatarGroup + Scope Meta */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-separator/80 pt-5">
            {organizations.length > 0 ? (
              <div className="flex items-center gap-3">
                <AvatarGroup size="sm">
                  {organizations.slice(0, 4).map((org, idx) => (
                    <Avatar
                      key={org.id}
                      aria-label={org.name}
                      className="ring-2 ring-background"
                      color={getAvatarColor(idx)}
                    >
                      <Avatar.Image
                        alt={org.name}
                        src={getOrganizationAvatarUrl(org.id, org.name)}
                      />
                      <Avatar.Fallback>{getInitials(org.name)}</Avatar.Fallback>
                    </Avatar>
                  ))}
                  {organizations.length > 4 ? (
                    <AvatarGroup.Count className="ring-2 ring-background">
                      +{formatNumber(organizations.length - 4)}
                    </AvatarGroup.Count>
                  ) : null}
                </AvatarGroup>
                <span className="text-xs font-medium text-muted tabular-nums">
                  {formatMessage(
                    t.home.partnerGroupsActiveFormat,
                    { count: stats.activeOrganizationsCount },
                    locale,
                  )}
                </span>
              </div>
            ) : null}

            <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" className="size-3.5 text-accent" />
                {formatMessage(t.home.zonesCountFormat, { count: areasCount }, locale)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="size-3.5 text-accent" />
                {formatMessage(
                  t.home.windowDaysFormat,
                  { days: stats.windowDays },
                  locale,
                )}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Visual Right Column */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="relative lg:col-span-6"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_CUBIC }}
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-sm">
            <Image
              fill
              priority
              alt={t.home.heroAlt}
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 48vw"
              src="/images/hero-noakhali-relief.jpg"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
            />

            <p className="absolute right-3.5 bottom-3.5 hidden items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white/95 backdrop-blur-xs sm:inline-flex">
              <MapPin aria-hidden="true" className="size-3" />
              {t.home.heroShelterBadge}
            </p>
          </div>

          {/* Floating Snapshot Badge (stacks below photo on mobile, floats on sm+) */}
          <div className="mt-3 rounded-2xl border border-border bg-surface p-3.5 shadow-2xs sm:mt-0 sm:absolute sm:left-4 sm:bottom-4 sm:w-64 sm:border-white/25 sm:bg-surface/95 sm:shadow-sm sm:backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-accent"
                />
                {t.home.snapshotLiveCoverage}
              </span>
              <span className="text-[11px] font-normal text-muted">
                {formatMessage(
                  t.home.snapshotWindowFormat,
                  { days: stats.windowDays },
                  locale,
                )}
              </span>
            </div>

            <div className="mt-2.5 flex flex-col gap-1.5 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-danger">
                  <AlertTriangle aria-hidden="true" className="size-3.5" />
                  {t.common.status.uncovered}
                </span>
                <span className="font-bold text-foreground">
                  {formatMessage(
                    t.home.snapshotZonesFormat,
                    { count: stats.statusCounts.uncovered },
                    locale,
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-success">
                  <CheckCircle2 aria-hidden="true" className="size-3.5" />
                  {t.common.status.covered} (≥{formatDigits(stats.thresholdPct)}
                  %)
                </span>
                <span className="font-bold text-foreground">
                  {formatMessage(
                    t.home.snapshotZonesFormat,
                    { count: stats.statusCounts.covered },
                    locale,
                  )}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 border-t border-separator pt-1.5 text-[11px] text-muted">
                <ShieldAlert
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-accent"
                />
                <span>{t.home.snapshotDuplicateActive}</span>
              </div>
            </div>
          </div>
          <span className="sr-only">{locale}</span>
        </motion.div>
      </div>
    </section>
  );
}
