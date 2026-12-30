import NextLink from "next/link";
import { buttonVariants } from "@heroui/styles";
import { AlertTriangle, ArrowUpRight, MapPin, Radio } from "lucide-react";
import { CoordinationStory } from "@/components/home/CoordinationStory";
import { HeroSection } from "@/components/home/HeroSection";
import { MetricsStrip } from "@/components/home/MetricsStrip";
import { RoleWorkflowSection } from "@/components/home/RoleWorkflowSection";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatusChip } from "@/components/layout/StatusChip";
import { CoverageMap } from "@/components/map/CoverageMap";
import { Legend } from "@/components/map/Legend";
import { FadeIn } from "@/components/motion/Reveal";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getPublicCoverageData,
  type PublicCoverageData,
} from "@/lib/services/coverage";

export const dynamic = "force-dynamic";

export default async function PublicDashboardPage() {
  const { locale, t, formatNumber } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          bengaliSubtitle={t.common.brandTagline}
          title={t.common.brandName}
        />
        <ErrorState
          title={t.home.supabaseMissingTitle}
          description={t.home.supabaseMissingDesc}
        />
      </div>
    );
  }

  let data: PublicCoverageData | null = null;
  let loadError: string | null = null;
  const session = await getSessionContext();

  try {
    data = await getPublicCoverageData();
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.home.errorFallbackDesc;
  }

  if (loadError || !data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.common.brandName} />
        <ErrorState
          title={t.home.errorTitle}
          description={loadError ?? t.home.errorFallbackDesc}
        />
      </div>
    );
  }

  const { areas, organizations, stats } = data;
  const uncoveredAreas = areas
    .filter((a) => a.status === "uncovered")
    .sort((a, b) => b.affectedHouseholds - a.affectedHouseholds);

  return (
    <div className="flex flex-col gap-12 pb-6 sm:gap-20 sm:pb-8 lg:gap-24">
      <HeroSection
        areasCount={areas.length}
        isSignedIn={Boolean(session)}
        organizations={organizations}
        stats={stats}
      />

      <MetricsStrip areasCount={areas.length} stats={stats} />

      {/* Unified Split Live Command Window */}
      <FadeIn>
        <section
          aria-label="Live area coverage and uncovered gaps"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                <Radio aria-hidden="true" className="size-3.5" />
                {t.home.mapSectionEyebrow}
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t.home.mapSectionTitle}
              </h2>
            </div>
            <NextLink
              href="/map"
              className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex items-center gap-1.5`}
            >
              <span>
                {formatMessage(
                  t.home.mapSectionExploreFormat,
                  { count: areas.length },
                  locale,
                )}
              </span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </NextLink>
          </div>

          <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
            <div className="grid lg:grid-cols-12">
              {/* Left Map Column */}
              <div className="flex min-w-0 flex-col lg:col-span-7">
                <CoverageMap
                  borderless
                  areas={areas}
                  heightClass="h-[320px] sm:h-[440px]"
                />
                <div className="border-t border-separator bg-surface-secondary/70 p-3">
                  <Legend thresholdPct={stats.thresholdPct} />
                </div>
              </div>

              {/* Right Uncovered Priority Queue */}
              <div className="flex min-w-0 flex-col border-t border-separator bg-surface lg:col-span-5 lg:border-s lg:border-t-0">
                <div className="flex items-center justify-between gap-3 border-b border-separator px-4 py-3.5 sm:px-5 sm:py-4">
                  <div className="flex min-w-0 items-center gap-2">
                    <AlertTriangle
                      aria-hidden="true"
                      className="size-4 shrink-0 text-danger"
                    />
                    <h3 className="truncate text-sm font-bold text-foreground">
                      {formatMessage(
                        t.home.uncoveredQueueTitleFormat,
                        { count: uncoveredAreas.length },
                        locale,
                      )}
                    </h3>
                  </div>
                  <StatusChip status="uncovered" />
                </div>

                <div className="flex-1 p-4">
                  {uncoveredAreas.length === 0 ? (
                    <EmptyState
                      title={t.home.uncoveredQueueEmptyTitle}
                      description={t.home.uncoveredQueueEmptyDesc}
                    />
                  ) : (
                    <ul className="flex max-h-[410px] flex-col divide-y divide-separator overflow-y-auto">
                      {uncoveredAreas.map((area) => (
                        <li
                          key={area.areaId}
                          className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-2.5">
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 size-3.5 shrink-0 text-danger"
                            />
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-semibold text-foreground">
                                {area.name}
                              </span>
                              <span className="truncate text-xs text-muted">
                                {area.upazila}, {area.district}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end text-xs tabular-nums">
                            <span className="font-semibold text-foreground">
                              {formatNumber(area.affectedHouseholds)}{" "}
                              {t.common.householdsLabel}
                            </span>
                            <span className="text-muted">
                              {area.plannedCount > 0
                                ? formatMessage(
                                    t.mapPage.plannedCountFormat,
                                    { count: area.plannedCount },
                                    locale,
                                  )
                                : t.home.noDispatchLabel}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      <CoordinationStory
        areas={areas}
        isSignedIn={Boolean(session)}
        organizations={organizations}
      />

      <RoleWorkflowSection isSignedIn={Boolean(session)} />
    </div>
  );
}
