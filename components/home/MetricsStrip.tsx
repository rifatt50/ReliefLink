"use client";

import { Chip, Label, Meter } from "@heroui/react";
import { HeartHandshake, MapPin, Package, Users } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { FadeIn } from "@/components/motion/Reveal";
import { formatMessage } from "@/lib/i18n/dictionary";
import type { PublicDashboardStats } from "@/lib/domain/types";

interface MetricsStripProps {
  stats: PublicDashboardStats;
  areasCount: number;
}

export function MetricsStrip({ stats, areasCount }: MetricsStripProps) {
  const { locale, t, formatNumber, formatDigits } = useLanguage();

  return (
    <FadeIn>
      <section
        aria-label="Public relief impact metrics"
        className="overflow-hidden rounded-2xl border border-border/90 bg-surface/90 shadow-xs backdrop-blur-xs"
      >
        <div className="grid grid-cols-1 divide-y divide-separator sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          {/* 1. Dispatches */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>
                {formatMessage(
                  t.home.metricsDispatchesTitleFormat,
                  { days: stats.windowDays },
                  locale,
                )}
              </span>
              <Package aria-hidden="true" className="size-4 text-accent" />
            </div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatNumber(stats.totalDeliveries)}
            </p>
            <p className="text-xs text-muted tabular-nums">
              {formatMessage(
                t.home.metricsDispatchesDetailFormat,
                {
                  delivered: stats.deliveredCount,
                  planned: stats.plannedCount,
                },
                locale,
              )}
            </p>
          </div>

          {/* 2. Households Reached */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>{t.home.metricsHouseholdsReached}</span>
              <Users aria-hidden="true" className="size-4 text-accent" />
            </div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatNumber(stats.totalHouseholdsReached)}
            </p>
            <Meter
              aria-label={t.home.metricsHouseholdsReached}
              color="accent"
              size="sm"
              value={stats.overallCoveragePct}
            >
              <div className="flex items-center justify-between text-xs text-muted tabular-nums">
                <Label className="text-xs font-normal text-muted">
                  {formatMessage(
                    t.home.metricsHouseholdsOfFormat,
                    { total: stats.totalAffectedHouseholds },
                    locale,
                  )}
                </Label>
                <span className="text-xs font-medium text-foreground tabular-nums">
                  {formatDigits(`${stats.overallCoveragePct}%`)}
                </span>
              </div>
              <Meter.Track>
                <Meter.Fill />
              </Meter.Track>
            </Meter>
          </div>

          {/* 3. Monitored Unions */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>{t.home.metricsMonitoredUnions}</span>
              <MapPin aria-hidden="true" className="size-4 text-accent" />
            </div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatNumber(areasCount)}
            </p>
            <div className="flex flex-wrap gap-1.5 tabular-nums">
              <Chip color="danger" size="sm" variant="soft">
                <Chip.Label>
                  {formatNumber(stats.statusCounts.uncovered)}{" "}
                  {t.common.status.uncovered}
                </Chip.Label>
              </Chip>
              <Chip color="warning" size="sm" variant="soft">
                <Chip.Label>
                  {formatNumber(stats.statusCounts.partial)}{" "}
                  {t.common.status.partial}
                </Chip.Label>
              </Chip>
              <Chip color="success" size="sm" variant="soft">
                <Chip.Label>
                  {formatNumber(stats.statusCounts.covered)}{" "}
                  {t.common.status.covered}
                </Chip.Label>
              </Chip>
            </div>
          </div>

          {/* 4. Partner Agencies */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>{t.home.metricsActiveOrgs}</span>
              <HeartHandshake aria-hidden="true" className="size-4 text-accent" />
            </div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
              {formatNumber(stats.activeOrganizationsCount)}
            </p>
            <p className="text-xs text-muted">{t.home.metricsActiveOrgsHint}</p>
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
