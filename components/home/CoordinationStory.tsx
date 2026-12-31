"use client";

import Image from "next/image";
import NextLink from "next/link";
import { Avatar, Meter } from "@heroui/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Handshake,
  Layers,
  MapPin,
  Repeat,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { FadeIn } from "@/components/motion/Reveal";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getOrganizationAvatarUrl } from "@/lib/domain/avatars";
import { calculateCoveragePercent } from "@/lib/domain/coverage";
import { getAvatarColor, getInitials } from "@/lib/domain/format";
import type { AreaCoverageDetail } from "@/lib/domain/types";
import type { PartnerOrganizationSummary } from "@/lib/services/coverage";

interface CoordinationStoryProps {
  organizations: PartnerOrganizationSummary[];
  areas: AreaCoverageDetail[];
  isSignedIn?: boolean;
}

function getOrgTypeIcon(type: string) {
  const lower = type.toLowerCase();
  if (lower.includes("student")) return GraduationCap;
  if (lower.includes("volunteer")) return Users;
  return Building2;
}

export function CoordinationStory({
  organizations,
  areas,
  isSignedIn = false,
}: CoordinationStoryProps) {
  const { locale, t, formatNumber, formatDigits } = useLanguage();
  const districtRows = Array.from(
    areas.reduce(
      (acc, area) => {
        const current = acc.get(area.district) ?? {
          district: area.district,
          affected: 0,
          reached: 0,
          uncoveredCount: 0,
          partialCount: 0,
          coveredCount: 0,
          plannedCount: 0,
          totalCount: 0,
        };
        current.affected += area.affectedHouseholds;
        current.reached += area.householdsReached;
        if (area.status === "uncovered") current.uncoveredCount += 1;
        if (area.status === "partial") current.partialCount += 1;
        if (area.status === "covered") current.coveredCount += 1;
        current.plannedCount += area.plannedCount;
        current.totalCount += 1;
        acc.set(area.district, current);
        return acc;
      },
      new Map<
        string,
        {
          district: string;
          affected: number;
          reached: number;
          uncoveredCount: number;
          partialCount: number;
          coveredCount: number;
          plannedCount: number;
          totalCount: number;
        }
      >(),
    ),
  )
    .map(([, row]) => ({
      ...row,
      coveragePct: calculateCoveragePercent(row.reached, row.affected),
    }))
    .sort((a, b) => a.district.localeCompare(b.district));

  const totalUncovered = districtRows.reduce(
    (sum, row) => sum + row.uncoveredCount,
    0,
  );

  const flaggedCandidate =
    areas
      .filter((area) => area.status === "covered" || area.plannedCount > 0)
      .sort(
        (a, b) =>
          b.coveragePct - a.coveragePct || b.plannedCount - a.plannedCount,
      )[0] ?? areas[0];

  const flaggedZone = flaggedCandidate
    ? {
        areaName: flaggedCandidate.name,
        upazila: flaggedCandidate.upazila,
        district: flaggedCandidate.district,
        orgName:
          flaggedCandidate.plannedOrgs[0] ??
          flaggedCandidate.deliveredOrgs[0] ??
          organizations[0]?.name ??
          "Feni Youth Relief Network",
        plannedCount: flaggedCandidate.plannedCount,
        coveragePct: flaggedCandidate.coveragePct,
      }
    : {
        areaName: "Chhagalnaiya Highway",
        upazila: "Chhagalnaiya",
        district: "Feni",
        orgName: organizations[0]?.name ?? "Feni Youth Relief Network",
        plannedCount: 1,
        coveragePct: 89,
      };

  const uncoveredCandidate = areas
    .filter((area) => area.status === "uncovered")
    .sort(
      (a, b) =>
        (a.plannedCount === 0 ? 0 : 1) - (b.plannedCount === 0 ? 0 : 1) ||
        b.affectedHouseholds - a.affectedHouseholds,
    )[0];

  const redirectZone = uncoveredCandidate
    ? {
        areaId: uncoveredCandidate.areaId,
        areaName: uncoveredCandidate.name,
        upazila: uncoveredCandidate.upazila,
        district: uncoveredCandidate.district,
        affectedHouseholds: uncoveredCandidate.affectedHouseholds,
        coveragePct: uncoveredCandidate.coveragePct,
      }
    : {
        areaId: null as string | null,
        areaName: "Box Mahmud Interior",
        upazila: "Parshuram",
        district: "Feni",
        affectedHouseholds: 260,
        coveragePct: 0,
      };

  const dispatchTargetPath = redirectZone.areaId
    ? `/deliveries?area=${encodeURIComponent(redirectZone.areaId)}`
    : "/deliveries";
  const dispatchHref = isSignedIn
    ? dispatchTargetPath
    : `/login?next=${encodeURIComponent(dispatchTargetPath)}`;

  return (
    <section className="flex flex-col gap-10">
      {/* Compact Partner Avatar Strip */}
      {organizations.length > 0 ? (
        <FadeIn className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              <Handshake aria-hidden="true" className="size-3.5" />
              {t.home.partnersEyebrow}
            </span>
            <span className="text-xs text-muted">
              {formatMessage(
                t.home.partnersSubtitleFormat,
                { count: organizations.length },
                locale,
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {organizations.map((org, idx) => {
              const TypeIcon = getOrgTypeIcon(org.type);
              return (
                <div
                  key={org.id}
                  className="inline-flex max-w-full min-w-0 items-center gap-2.5 rounded-full border border-border bg-surface/90 py-1.5 pe-3.5 ps-1.5 shadow-2xs transition-colors hover:border-accent/40"
                >
                  <Avatar className="shrink-0" color={getAvatarColor(idx)} size="sm">
                    <Avatar.Image
                      alt={org.name}
                      src={getOrganizationAvatarUrl(org.id, org.name)}
                    />
                    <Avatar.Fallback>{getInitials(org.name)}</Avatar.Fallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {org.name}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate text-[11px] text-muted">
                      <TypeIcon aria-hidden="true" className="size-2.5 shrink-0" />
                      {org.type}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </FadeIn>
      ) : null}

      {/* Asymmetric 12-Column Bento Showcase */}
      <div className="flex flex-col gap-5">
        <FadeIn className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              <Layers aria-hidden="true" className="size-3.5" />
              {t.home.storyEyebrow}
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t.home.storyTitle}
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted">
            {t.home.storySubtitle}
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Tile 1: Editorial Field Photo Tile (7 cols) */}
          <FadeIn className="min-w-0 md:col-span-7">
            <figure className="group relative h-full min-h-[260px] overflow-hidden rounded-3xl border border-border bg-surface-secondary sm:min-h-[350px]">
              <Image
                fill
                alt="Flood relief distribution in Begumganj Upazila, Noakhali in September 2024"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 56vw"
                src="/images/begumganj-distribution.jpg"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4 sm:p-6">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                  <MapPin aria-hidden="true" className="size-3" />
                  {t.home.lessonBadge}
                </span>
                <h3 className="font-display text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
                  {t.home.lessonHeadline}
                </h3>
                <p className="text-xs text-white/80">
                  {t.home.lessonBody}
                </p>
              </figcaption>
            </figure>
          </FadeIn>

          {/* Tile 2: Live District Coverage Breakdown (5 cols) */}
          <FadeIn className="min-w-0 md:col-span-5" delay={0.05}>
            <div className="flex h-full min-w-0 flex-col rounded-3xl border border-border bg-surface p-4 shadow-2xs sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                    {t.home.breakdownEyebrow}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-foreground">
                    {t.home.breakdownTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {t.home.breakdownSubtitle}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <MapPin aria-hidden="true" className="size-4" />
                </span>
              </div>

              <div className="mt-5 flex flex-1 flex-col divide-y divide-separator/80">
                {districtRows.map((row) => (
                  <div
                    key={row.district}
                    className="flex flex-col gap-2.5 py-4 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-end justify-between gap-3">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="font-display text-base font-bold tracking-tight text-foreground">
                          {row.district}
                        </span>
                        <span className="text-xs text-muted tabular-nums">
                          {formatMessage(
                            t.home.breakdownMetaFormat,
                            {
                              total: row.totalCount,
                              planned: row.plannedCount,
                            },
                            locale,
                          )}
                        </span>
                      </div>
                      <span className="font-display text-2xl font-extrabold leading-none tracking-tight text-foreground tabular-nums">
                        {formatDigits(`${row.coveragePct}%`)}
                      </span>
                    </div>

                    <Meter
                      aria-label={`${row.district} household coverage`}
                      color="accent"
                      size="md"
                      value={row.coveragePct}
                    >
                      <Meter.Track>
                        <Meter.Fill />
                      </Meter.Track>
                    </Meter>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs tabular-nums">
                      <span className="font-medium text-muted">
                        {formatMessage(
                          t.home.breakdownOfFormat,
                          {
                            reached: row.reached,
                            affected: row.affected,
                          },
                          locale,
                        )}
                      </span>
                      <div className="inline-flex flex-wrap items-center gap-2.5 text-[11px] font-medium">
                        <span className="inline-flex items-center gap-1 text-danger">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-danger"
                          />
                          {formatNumber(row.uncoveredCount)}{" "}
                          {t.common.status.uncovered}
                        </span>
                        <span className="inline-flex items-center gap-1 text-warning">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-warning"
                          />
                          {formatNumber(row.partialCount)}{" "}
                          {t.common.status.partial}
                        </span>
                        <span className="inline-flex items-center gap-1 text-success">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-success"
                          />
                          {formatNumber(row.coveredCount)}{" "}
                          {t.common.status.covered}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-separator/80 pt-3.5 text-xs">
                <span className="text-muted tabular-nums">
                  {formatMessage(
                    t.home.breakdownPriorityUncoveredFormat,
                    { count: totalUncovered },
                    locale,
                  )}
                </span>
                <NextLink
                  href="/map"
                  className="inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-foreground"
                >
                  <span>{t.home.breakdownFilterLink}</span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </NextLink>
              </div>
            </div>
          </FadeIn>

          {/* Tile 3: Minimal Smart Safeguard Flow Card (5 cols) */}
          <FadeIn className="min-w-0 md:col-span-5" delay={0.08}>
            <div className="flex h-full min-w-0 flex-col rounded-3xl border border-border bg-surface p-4 shadow-2xs sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                    {t.home.safeguardEyebrow}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-foreground">
                    {t.home.safeguardTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {t.home.safeguardSubtitle}
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-warning/15 text-warning">
                  <ShieldAlert aria-hidden="true" className="size-4" />
                </span>
              </div>

              <div className="mt-5 flex flex-1 flex-col justify-center">
                {/* Step 1: Flagged Overlap Zone */}
                <div className="flex flex-col gap-1.5 pb-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-warning">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-warning"
                      />
                      {t.home.safeguardFlaggedLabel}
                    </span>
                    <span className="font-display text-lg font-extrabold text-foreground tabular-nums">
                      {formatDigits(`${flaggedZone.coveragePct}%`)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <p className="font-display text-base font-bold tracking-tight text-foreground">
                      {flaggedZone.areaName}
                    </p>
                    <span className="text-xs text-muted">
                      {flaggedZone.upazila}, {flaggedZone.district}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted tabular-nums">
                    {flaggedZone.orgName} ·{" "}
                    {formatMessage(
                      t.home.safeguardPlannedMetaFormat,
                      {
                        planned: flaggedZone.plannedCount,
                        pct: flaggedZone.coveragePct,
                      },
                      locale,
                    )}
                  </p>
                </div>

                {/* Hairline Redirect Connector */}
                <div className="flex items-center gap-2.5 border-y border-separator/80 py-2.5 text-xs font-medium text-accent">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                    <ArrowDown aria-hidden="true" className="size-3.5" />
                  </span>
                  <span>{t.home.safeguardRedirectStep}</span>
                </div>

                {/* Step 2: Suggested Uncovered Target */}
                <div className="flex flex-col gap-1.5 pt-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-danger">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-danger"
                      />
                      {t.home.safeguardPriorityTargetLabel}
                    </span>
                    <span className="font-display text-lg font-extrabold text-danger tabular-nums">
                      {formatDigits(`${redirectZone.coveragePct}%`)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <p className="font-display text-base font-bold tracking-tight text-foreground">
                      {redirectZone.areaName}
                    </p>
                    <span className="text-xs text-muted tabular-nums">
                      {redirectZone.upazila}, {redirectZone.district} ·{" "}
                      {formatNumber(redirectZone.affectedHouseholds)}{" "}
                      {t.common.householdsLabel}
                    </span>
                  </div>
                  <div className="pt-1">
                    <NextLink
                      href={dispatchHref}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-foreground"
                    >
                      <span>{t.home.safeguardDispatchTargetBtn}</span>
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </NextLink>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-separator/80 pt-3.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-muted">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-3.5 text-accent"
                  />
                  {t.home.safeguardNonBlocking}
                </span>
                <NextLink
                  href="/map"
                  className="inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-foreground"
                >
                  <span>{t.home.safeguardPickBtn}</span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </NextLink>
              </div>
            </div>
          </FadeIn>

          {/* Tile 4: Volunteer & Exchange Photo Tile (7 cols) */}
          <FadeIn className="min-w-0 md:col-span-7" delay={0.12}>
            <figure className="group relative h-full min-h-[260px] overflow-hidden rounded-3xl border border-border bg-surface-secondary sm:min-h-[350px]">
              <Image
                fill
                alt="Volunteer relief material distribution team coordinating emergency supplies"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 56vw"
                src="/images/relief-team.jpg"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4 sm:p-6">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                  <Repeat aria-hidden="true" className="size-3" />
                  {t.home.exchangeBadge}
                </span>
                <h3 className="font-display text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
                  {t.home.exchangeHeadline}
                </h3>
                <p className="text-xs text-white/80">
                  {t.home.exchangeBody}
                </p>
              </figcaption>
            </figure>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
