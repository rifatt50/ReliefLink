import NextLink from "next/link";
import { Avatar, Chip, Meter } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  ArrowUpRight,
  Building2,
  History,
  MapPin,
  Package,
  Repeat,
  SlidersHorizontal,
  Truck,
  Users,
} from "lucide-react";
import {
  CoverageStatusDonutChart,
  DeliveriesByCategoryChart,
  DeliveryActivityChart,
} from "@/components/dashboard/DashboardCharts";
import { StatusChip } from "@/components/layout/StatusChip";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { getOrganizationAvatarUrl } from "@/lib/domain/avatars";
import {
  buildCategoryBreakdown,
  buildDeliveryTimeline,
} from "@/lib/domain/dashboard-metrics";
import {
  formatBdDate,
  getAvatarColor,
  getInitials,
} from "@/lib/domain/format";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getAdminDeliveries,
  getAdminExchangeAndSettings,
  getAdminUsers,
} from "@/lib/services/admin";
import { getPublicCoverageData } from "@/lib/services/coverage";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const { locale, t, formatNumber } = await getServerI18n();
  let coverage: Awaited<ReturnType<typeof getPublicCoverageData>> | null = null;
  let users: Awaited<ReturnType<typeof getAdminUsers>> = [];
  let deliveries: Awaited<ReturnType<typeof getAdminDeliveries>> = [];
  let exchangeAndSettings: Awaited<
    ReturnType<typeof getAdminExchangeAndSettings>
  > | null = null;
  let loadError: string | null = null;

  try {
    [coverage, users, deliveries, exchangeAndSettings] = await Promise.all([
      getPublicCoverageData(),
      getAdminUsers(),
      getAdminDeliveries(),
      getAdminExchangeAndSettings(),
    ]);
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.admin.errorFallbackDesc;
  }

  if (loadError || !coverage || !exchangeAndSettings) {
    return (
      <ErrorState
        title={t.admin.errorTitle}
        description={loadError ?? t.admin.errorFallbackDesc}
      />
    );
  }

  const orgIndexById = new Map(
    coverage.organizations.map((org, idx) => [org.id, idx]),
  );

  const timelineData = buildDeliveryTimeline(deliveries);
  const categoryData = buildCategoryBreakdown(deliveries);
  const deliveredCount = deliveries.filter(
    (d) => d.status === "delivered",
  ).length;
  const plannedCount = deliveries.filter((d) => d.status === "planned").length;
  const openPostsCount = exchangeAndSettings.posts.filter(
    (p) => p.status === "open",
  ).length;
  const claimedPostsCount = exchangeAndSettings.posts.filter(
    (p) => p.status === "claimed",
  ).length;

  const uncoveredAreas = coverage.areas
    .filter((area) => area.status === "uncovered")
    .sort((a, b) => b.affectedHouseholds - a.affectedHouseholds)
    .slice(0, 5);

  const recentDeliveries = deliveries.slice(0, 5);

  const managementModules = [
    {
      href: "/admin/areas",
      label: t.admin.modAreasTitle,
      description: t.admin.modAreasDesc,
      count: coverage.areas.length,
      icon: MapPin,
    },
    {
      href: "/admin/organizations",
      label: t.admin.modOrgsTitle,
      description: t.admin.modOrgsDesc,
      count: coverage.organizations.length,
      icon: Building2,
    },
    {
      href: "/admin/users",
      label: t.admin.modUsersTitle,
      description: t.admin.modUsersDesc,
      count: users.length,
      icon: Users,
    },
    {
      href: "/admin/deliveries",
      label: t.admin.modDeliveriesTitle,
      description: t.admin.modDeliveriesDesc,
      count: deliveries.length,
      icon: Truck,
    },
    {
      href: "/admin/exchange",
      label: t.admin.modExchangeTitle,
      description: t.admin.modExchangeDesc,
      count: exchangeAndSettings.posts.length,
      icon: Repeat,
    },
    {
      href: "/admin/activity",
      label: t.admin.modActivityTitle,
      description: t.admin.modActivityDesc,
      count: deliveries.length + exchangeAndSettings.posts.length,
      icon: History,
    },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Executive KPI Cards */}
      <section
        aria-label="Platform governance KPIs"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t.admin.kpiZonesTitle}</span>
            <MapPin aria-hidden="true" className="size-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
            {formatNumber(coverage.areas.length)}
          </p>
          <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
            <span>
              {formatMessage(
                t.admin.kpiZonesDetailFormat,
                {
                  uncovered: coverage.stats.statusCounts.uncovered,
                  covered: coverage.stats.statusCounts.covered,
                },
                locale,
              )}
            </span>
            <NextLink
              href="/admin/areas"
              className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
            >
              {t.admin.kpiManageLink}
              <ArrowUpRight aria-hidden="true" className="size-3" />
            </NextLink>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t.admin.kpiHouseholdsTitle}</span>
            <Users aria-hidden="true" className="size-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
            {formatNumber(coverage.stats.totalHouseholdsReached)}
          </p>
          <div className="flex flex-col gap-1.5">
            <Meter
              aria-label={t.admin.kpiHouseholdsTitle}
              color="accent"
              size="sm"
              value={coverage.stats.overallCoveragePct}
            >
              <Meter.Track>
                <Meter.Fill />
              </Meter.Track>
            </Meter>
            <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
              <span>
                {formatMessage(
                  t.admin.kpiHouseholdsDetailFormat,
                  {
                    pct: coverage.stats.overallCoveragePct,
                    total: coverage.stats.totalAffectedHouseholds,
                  },
                  locale,
                )}
              </span>
              <NextLink
                href="/map"
                className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
              >
                {t.admin.kpiMapLink}
                <ArrowUpRight aria-hidden="true" className="size-3" />
              </NextLink>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t.admin.kpiDispatchesTitle}</span>
            <Truck aria-hidden="true" className="size-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
            {formatNumber(deliveries.length)}
          </p>
          <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
            <span>
              {formatMessage(
                t.admin.kpiDispatchesDetailFormat,
                {
                  delivered: deliveredCount,
                  planned: plannedCount,
                },
                locale,
              )}
            </span>
            <NextLink
              href="/admin/deliveries"
              className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
            >
              {t.admin.kpiModerateLink}
              <ArrowUpRight aria-hidden="true" className="size-3" />
            </NextLink>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t.admin.kpiNetworkTitle}</span>
            <Building2 aria-hidden="true" className="size-4 text-accent" />
          </div>
          <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
            {formatNumber(coverage.organizations.length)}
          </p>
          <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
            <span>
              {formatMessage(
                t.admin.kpiNetworkDetailFormat,
                {
                  users: users.length,
                  openPosts: openPostsCount,
                },
                locale,
              )}
            </span>
            <NextLink
              href="/admin/users"
              className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
            >
              {t.admin.kpiUsersLink}
              <ArrowUpRight aria-hidden="true" className="size-3" />
            </NextLink>
          </div>
        </div>
      </section>

      {/* Row 2: Recharts Analytics Row */}
      <section
        aria-label="Coverage and delivery analytics"
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-5">
          <CoverageStatusDonutChart
            covered={coverage.stats.statusCounts.covered}
            overallCoveragePct={coverage.stats.overallCoveragePct}
            partial={coverage.stats.statusCounts.partial}
            thresholdPct={exchangeAndSettings.settings.coveredThresholdPct}
            uncovered={coverage.stats.statusCounts.uncovered}
            windowDays={exchangeAndSettings.settings.coverageWindowDays}
          />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <DeliveryActivityChart data={timelineData} />
        </div>
      </section>

      {/* Row 3: Supply Mix & Priority Uncovered Queue */}
      <section
        aria-label="Supply composition and priority uncovered zones"
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-6">
          <DeliveriesByCategoryChart data={categoryData} />
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                {t.admin.uncoveredEyebrow}
              </span>
              <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                {formatMessage(
                  t.admin.uncoveredTitleFormat,
                  { count: coverage.stats.statusCounts.uncovered },
                  locale,
                )}
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                {t.admin.uncoveredSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <NextLink
                href="/map"
                className="text-muted transition-colors hover:text-foreground"
              >
                {t.admin.kpiMapLink}
              </NextLink>
              <NextLink
                href="/admin/areas"
                className="inline-flex items-center gap-1 text-accent transition-colors hover:text-foreground"
              >
                <span>{t.admin.kpiManageLink}</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </NextLink>
            </div>
          </div>

          {uncoveredAreas.length === 0 ? (
            <EmptyState
              title={t.admin.allCoveredTitle}
              description={t.admin.allCoveredDesc}
            />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-separator/80">
              {uncoveredAreas.map((area) => (
                <li
                  key={area.areaId}
                  className="flex flex-col items-start gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <div className="flex w-full min-w-0 items-start gap-2.5 sm:w-auto sm:flex-1">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-danger"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {area.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {area.upazila}, {area.district} ·{" "}
                        {formatNumber(area.affectedHouseholds)}{" "}
                        {t.common.householdsLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 ps-6 sm:w-auto sm:shrink-0 sm:justify-end sm:ps-0">
                    <span className="text-xs text-muted tabular-nums">
                      {formatMessage(
                        t.mapPage.plannedCountFormat,
                        { count: area.plannedCount },
                        locale,
                      )}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StatusChip status="uncovered" />
                      <NextLink
                        href={`/deliveries?area=${encodeURIComponent(area.areaId)}`}
                        className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex items-center gap-1`}
                      >
                        <Truck
                          aria-hidden="true"
                          className="size-3.5 text-accent"
                        />
                        <span>{t.admin.dispatchBtn}</span>
                      </NextLink>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-separator/80 pt-3.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted tabular-nums">
              <SlidersHorizontal
                aria-hidden="true"
                className="size-3.5 text-accent"
              />
              <span>
                {formatMessage(
                  t.admin.rulesSummaryFormat,
                  {
                    days: exchangeAndSettings.settings.coverageWindowDays,
                    threshold:
                      exchangeAndSettings.settings.coveredThresholdPct,
                    claimed: claimedPostsCount,
                  },
                  locale,
                )}
              </span>
            </span>
            <NextLink
              href="/admin/exchange"
              className="inline-flex items-center gap-1 font-semibold text-accent transition-colors hover:text-foreground"
            >
              <span>{t.admin.tuneRulesLink}</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </NextLink>
          </div>
        </div>
      </section>

      {/* Row 4: Recent Deliveries Ledger & Quick Management Hub */}
      <section
        aria-label="Recent deliveries and administration modules"
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                {t.admin.ledgerEyebrow}
              </span>
              <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                {t.admin.ledgerTitle}
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                {t.admin.ledgerSubtitle}
              </p>
            </div>
            <NextLink
              href="/admin/deliveries"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-foreground"
            >
              <span>{t.admin.ledgerModerateAllLink}</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </NextLink>
          </div>

          {recentDeliveries.length === 0 ? (
            <EmptyState
              title={t.admin.ledgerEmptyTitle}
              description={t.admin.ledgerEmptyDesc}
            />
          ) : (
            <ul className="flex flex-1 flex-col divide-y divide-separator/80">
              {recentDeliveries.map((item) => {
                const orgIdx = orgIndexById.get(item.orgId) ?? 0;
                return (
                  <li
                    key={item.id}
                    className="flex flex-col items-start gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <div className="flex w-full min-w-0 items-center gap-3 sm:w-auto">
                      <Avatar
                        className="shrink-0"
                        color={getAvatarColor(orgIdx)}
                        size="sm"
                      >
                        <Avatar.Image
                          alt={item.orgName}
                          src={getOrganizationAvatarUrl(
                            item.orgId,
                            item.orgName,
                          )}
                        />
                        <Avatar.Fallback>
                          {getInitials(item.orgName)}
                        </Avatar.Fallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.areaName}{" "}
                          <span className="font-normal text-muted">
                            ({item.district})
                          </span>
                        </p>
                        <p className="truncate text-xs text-muted tabular-nums">
                          {item.orgName} ·{" "}
                          {t.common.categories[item.itemCategory]} (
                          {formatMessage(
                            t.dashboard.unitsFormat,
                            { count: item.quantity },
                            locale,
                          )}
                          )
                        </p>
                      </div>
                    </div>

                    <div className="flex w-full flex-wrap items-center justify-between gap-2 ps-11 text-xs tabular-nums sm:w-auto sm:shrink-0 sm:justify-end sm:gap-2.5 sm:ps-0">
                      <span className="text-muted">
                        {formatNumber(item.householdsReached)}{" "}
                        {t.common.householdsShort} ·{" "}
                        {formatBdDate(item.deliveryDate, locale)}
                      </span>
                      <Chip
                        color={
                          item.status === "delivered" ? "success" : "warning"
                        }
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{t.common.status[item.status]}</Chip.Label>
                      </Chip>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                {t.admin.controlCenterEyebrow}
              </span>
              <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                {t.admin.controlCenterTitle}
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                {t.admin.controlCenterSubtitle}
              </p>
            </div>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Package aria-hidden="true" className="size-4" />
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {managementModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <NextLink
                  key={mod.href}
                  href={mod.href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-surface-secondary/45 p-3 transition-colors hover:border-accent/40 hover:bg-surface-secondary"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent shadow-2xs">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-accent">
                        {mod.label}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {mod.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold text-foreground tabular-nums">
                      {formatNumber(mod.count)}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                    />
                  </div>
                </NextLink>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
