import NextLink from "next/link";
import { redirect } from "next/navigation";
import { Avatar, Chip } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Map as MapIcon,
  MapPin,
  Package,
  Repeat,
  Truck,
  Users,
} from "lucide-react";
import {
  CoverageStatusDonutChart,
  DeliveriesByCategoryChart,
} from "@/components/dashboard/DashboardCharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatusChip } from "@/components/layout/StatusChip";
import { EmptyState } from "@/components/states/EmptyState";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import {
  getOrganizationAvatarUrl,
  getUserAvatarUrl,
} from "@/lib/domain/avatars";
import { buildCategoryBreakdown } from "@/lib/domain/dashboard-metrics";
import { formatBdDate, getAvatarColor, getInitials } from "@/lib/domain/format";
import type { UserRole } from "@/lib/domain/types";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getServerI18n } from "@/lib/i18n/server";
import { getAdminDeliveries } from "@/lib/services/admin";
import { getPublicCoverageData } from "@/lib/services/coverage";
import { getDeliveriesForSession } from "@/lib/services/deliveries";
import { getExchangePosts } from "@/lib/services/exchange";

export const dynamic = "force-dynamic";

function getRoleThemeColor(role: UserRole): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

export default async function DashboardPage() {
  const { locale, t, formatNumber } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.dashboard.pageTitleFallback} />
        <ErrorState
          title={t.dashboard.supabaseMissingTitle}
          description={t.dashboard.supabaseMissingDesc}
          action={
            <NextLink
              href="/"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              {t.dashboard.backToOverviewBtn}
            </NextLink>
          }
        />
      </div>
    );
  }

  const session = await getSessionContext();
  if (!session) {
    redirect("/login?next=/dashboard");
  }

  if (session.role === "admin") {
    redirect("/admin");
  }

  let coverage: Awaited<ReturnType<typeof getPublicCoverageData>> | null = null;
  let deliveries: Awaited<ReturnType<typeof getDeliveriesForSession>> = [];
  let exchangePosts: Awaited<ReturnType<typeof getExchangePosts>> = [];
  let fallbackRegionalDeliveries: Awaited<
    ReturnType<typeof getDeliveriesForSession>
  > = [];
  let loadError: string | null = null;

  try {
    [coverage, deliveries, exchangePosts] = await Promise.all([
      getPublicCoverageData(),
      getDeliveriesForSession(session),
      getExchangePosts(),
    ]);

    if (deliveries.length === 0) {
      fallbackRegionalDeliveries = await getAdminDeliveries();
    }
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.dashboard.errorFallbackDesc;
  }

  if (loadError || !coverage) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={formatMessage(t.dashboard.errorWelcomeFormat, {
            name: session.fullName,
          })}
        />
        <ErrorState
          title={t.dashboard.errorTitle}
          description={loadError ?? t.dashboard.errorFallbackDesc}
        />
      </div>
    );
  }

  const roleColor = getRoleThemeColor(session.role);
  const firstName = session.fullName.split(" ")[0] ?? session.fullName;

  const orgIndexById = new Map(
    coverage.organizations.map((org, idx) => [org.id, idx]),
  );

  const deliveredEntries = deliveries.filter((d) => d.status === "delivered");
  const plannedEntries = deliveries.filter((d) => d.status === "planned");
  const teamHouseholdsReached = deliveredEntries.reduce(
    (sum, item) => sum + item.householdsReached,
    0,
  );

  const uncoveredAreas = coverage.areas
    .filter((a) => a.status === "uncovered")
    .sort((a, b) => b.affectedHouseholds - a.affectedHouseholds);

  const openExchangePosts = exchangePosts.filter((p) => p.status === "open");
  const claimedExchangePosts = exchangePosts.filter(
    (p) => p.status === "claimed",
  );
  const highlightedExchangePosts = [
    ...openExchangePosts,
    ...claimedExchangePosts,
  ].slice(0, 4);

  const chartDeliveries =
    deliveries.length > 0 ? deliveries : fallbackRegionalDeliveries;
  const categoryData = buildCategoryBreakdown(chartDeliveries);

  // For volunteers, surface pending planned deliveries first so they can confirm arrivals quickly.
  const recentDeliveries =
    session.role === "volunteer"
      ? [...plannedEntries, ...deliveredEntries].slice(0, 5)
      : deliveries.slice(0, 5);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* 1. Executive Welcome Card */}
      <section
        aria-label="Workspace overview header"
        className="rounded-3xl border border-border bg-surface p-4 shadow-2xs sm:p-7"
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-6">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:gap-4">
            <Avatar
              className="shrink-0 ring-2 ring-surface-secondary shadow-xs"
              color={roleColor}
              size="lg"
            >
              <Avatar.Image
                alt={session.fullName}
                src={getUserAvatarUrl(session.email, session.role)}
              />
              <Avatar.Fallback>{getInitials(session.fullName)}</Avatar.Fallback>
            </Avatar>

            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Chip color={roleColor} size="sm" variant="soft">
                  <Chip.Label>{t.common.roles[session.role]}</Chip.Label>
                </Chip>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary/70 px-2.5 py-0.5 text-xs font-medium text-muted">
                  <Building2
                    aria-hidden="true"
                    className="size-3.5 text-accent"
                  />
                  <span>
                    {session.orgName ?? t.dashboard.partnerAgencyFallback}
                  </span>
                </span>
              </div>

              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {formatMessage(t.dashboard.welcomeBackFormat, {
                  name: firstName,
                })}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                {session.role === "coordinator"
                  ? t.dashboard.coordMissionSummary
                  : t.dashboard.volunteerMissionSummary}
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap lg:shrink-0">
            {session.role === "coordinator" ? (
              <>
                <NextLink
                  href="/deliveries"
                  className={`${buttonVariants({ variant: "primary" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
                >
                  <Truck aria-hidden="true" className="size-4" />
                  <span>{t.dashboard.logDeliveryBtn}</span>
                </NextLink>
                <NextLink
                  href="/exchange"
                  className={`${buttonVariants({ variant: "secondary" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
                >
                  <Repeat aria-hidden="true" className="size-4" />
                  <span>{t.dashboard.resourceExchangeBtn}</span>
                </NextLink>
              </>
            ) : (
              <>
                <NextLink
                  href="/deliveries"
                  className={`${buttonVariants({ variant: "primary" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
                >
                  <ClipboardCheck aria-hidden="true" className="size-4" />
                  <span>{t.dashboard.logFieldDeliveryBtn}</span>
                </NextLink>
                <NextLink
                  href="/map"
                  className={`${buttonVariants({ variant: "secondary" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
                >
                  <MapIcon aria-hidden="true" className="size-4" />
                  <span>{t.dashboard.coverageMapBtn}</span>
                </NextLink>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. Role-Tailored 4-Card KPI Strip */}
      <section
        aria-label="Key role metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {session.role === "coordinator" ? (
          <>
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.coordKpiDispatchesTitle}</span>
                <Package aria-hidden="true" className="size-4 text-accent" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(deliveries.length)}
              </p>
              <p className="text-xs text-muted tabular-nums">
                {formatMessage(
                  t.dashboard.coordKpiDispatchesDetailFormat,
                  {
                    delivered: deliveredEntries.length,
                    planned: plannedEntries.length,
                  },
                  locale,
                )}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.coordKpiHouseholdsTitle}</span>
                <Users aria-hidden="true" className="size-4 text-accent" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(teamHouseholdsReached)}
              </p>
              <p className="text-xs text-muted">
                {t.dashboard.coordKpiHouseholdsHint}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.coordKpiUncoveredTitle}</span>
                <AlertTriangle
                  aria-hidden="true"
                  className="size-4 text-danger"
                />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(uncoveredAreas.length)}
              </p>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{t.dashboard.coordKpiUncoveredHint}</span>
                <NextLink
                  href="/map"
                  className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
                >
                  {t.dashboard.coordKpiInspectLink}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </NextLink>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.coordKpiExchangeTitle}</span>
                <Repeat aria-hidden="true" className="size-4 text-accent" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(openExchangePosts.length)}
              </p>
              <div className="flex items-center justify-between text-xs text-muted tabular-nums">
                <span>
                  {formatMessage(
                    t.dashboard.coordKpiExchangeClaimedFormat,
                    { claimed: claimedExchangePosts.length },
                    locale,
                  )}
                </span>
                <NextLink
                  href="/exchange"
                  className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
                >
                  {t.dashboard.coordKpiBoardLink}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </NextLink>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.volKpiPendingTitle}</span>
                <Clock aria-hidden="true" className="size-4 text-warning" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(plannedEntries.length)}
              </p>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{t.dashboard.volKpiPendingHint}</span>
                <NextLink
                  href="/deliveries"
                  className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
                >
                  {t.dashboard.volKpiConfirmLink}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </NextLink>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.volKpiDeliveredTitle}</span>
                <CheckCircle2
                  aria-hidden="true"
                  className="size-4 text-success"
                />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(deliveredEntries.length)}
              </p>
              <p className="text-xs text-muted">
                {t.dashboard.volKpiDeliveredHint}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.volKpiHouseholdsTitle}</span>
                <Users aria-hidden="true" className="size-4 text-accent" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(teamHouseholdsReached)}
              </p>
              <p className="text-xs text-muted">
                {t.dashboard.volKpiHouseholdsHint}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{t.dashboard.volKpiTargetsTitle}</span>
                <MapPin aria-hidden="true" className="size-4 text-danger" />
              </div>
              <p className="font-display text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                {formatNumber(uncoveredAreas.length)}
              </p>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{t.dashboard.volKpiTargetsHint}</span>
                <NextLink
                  href="/map"
                  className="inline-flex items-center gap-0.5 font-semibold text-accent hover:text-foreground"
                >
                  {t.dashboard.volKpiMapLink}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </NextLink>
              </div>
            </div>
          </>
        )}
      </section>

      {/* 3. Visual Analytics Row (Recharts) */}
      <section
        aria-label="Coverage and supply analytics"
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="min-w-0 lg:col-span-5">
          <CoverageStatusDonutChart
            covered={coverage.stats.statusCounts.covered}
            overallCoveragePct={coverage.stats.overallCoveragePct}
            partial={coverage.stats.statusCounts.partial}
            thresholdPct={coverage.stats.thresholdPct}
            uncovered={coverage.stats.statusCounts.uncovered}
            windowDays={coverage.stats.windowDays}
          />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <DeliveriesByCategoryChart
            data={categoryData}
            subtitle={
              deliveries.length > 0
                ? formatMessage(t.dashboard.chartTeamMixSubtitleFormat, {
                    org: session.orgName ?? t.dashboard.partnerAgencyFallback,
                  })
                : t.dashboard.chartRegionalMixSubtitle
            }
            title={
              deliveries.length > 0
                ? t.dashboard.chartTeamMixTitle
                : t.dashboard.chartRegionalMixTitle
            }
          />
        </div>
      </section>

      {/* 4. Actionable Operations Split Row */}
      <section
        aria-label="Operational queues"
        className="grid gap-6 lg:grid-cols-12"
      >
        {/* Left: Recent Deliveries Feed */}
        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                {t.dashboard.feedEyebrow}
              </span>
              <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                {session.role === "volunteer"
                  ? t.dashboard.feedVolunteerTitle
                  : t.dashboard.feedCoordTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {session.role === "volunteer"
                  ? t.dashboard.feedVolunteerSubtitle
                  : t.dashboard.feedCoordSubtitle}
              </p>
            </div>
            <NextLink
              href="/deliveries"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-foreground"
            >
              <span>
                {session.role === "volunteer" && plannedEntries.length > 0
                  ? t.dashboard.confirmInDeliveriesLink
                  : t.dashboard.viewAllLink}
              </span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </NextLink>
          </div>

          {recentDeliveries.length === 0 ? (
            <EmptyState
              title={t.dashboard.feedEmptyTitle}
              description={t.dashboard.feedEmptyDesc}
              action={
                <NextLink
                  href="/deliveries"
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  {t.dashboard.logFirstDeliveryBtn}
                </NextLink>
              }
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
                          {t.common.categories[item.itemCategory]} ·{" "}
                          {formatMessage(
                            t.dashboard.unitsFormat,
                            { count: item.quantity },
                            locale,
                          )}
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

        {/* Right: Role-Specific Action Panel */}
        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-5">
          {session.role === "coordinator" ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                    {t.dashboard.exchangeEyebrow}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                    {t.dashboard.exchangeTitle}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    {t.dashboard.exchangeSubtitle}
                  </p>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Repeat aria-hidden="true" className="size-4" />
                </span>
              </div>

              {highlightedExchangePosts.length === 0 ? (
                <EmptyState
                  title={t.dashboard.exchangeEmptyTitle}
                  description={t.dashboard.exchangeEmptyDesc}
                />
              ) : (
                <ul className="flex flex-1 flex-col divide-y divide-separator/80">
                  {highlightedExchangePosts.map((post) => (
                    <li
                      key={post.id}
                      className="flex flex-col items-start gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <div className="w-full min-w-0 sm:w-auto sm:flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {t.common.categories[post.itemCategory]} ·{" "}
                          {formatMessage(
                            t.dashboard.unitsFormat,
                            { count: post.quantity },
                            locale,
                          )}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {post.orgName}
                          {post.areaName ? ` · ${post.areaName}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Chip
                          color={post.type === "offer" ? "accent" : "warning"}
                          size="sm"
                          variant="soft"
                        >
                          <Chip.Label>
                            {post.type === "offer"
                              ? t.exchange.typeOffer
                              : t.exchange.typeRequest}
                          </Chip.Label>
                        </Chip>
                        <Chip
                          color={post.status === "open" ? "success" : "default"}
                          size="sm"
                          variant="soft"
                        >
                          <Chip.Label>{t.common.status[post.status]}</Chip.Label>
                        </Chip>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <NextLink
                href="/exchange"
                className={`${buttonVariants({ variant: "secondary", fullWidth: true })} inline-flex items-center justify-center gap-2`}
              >
                <span>{t.dashboard.openExchangeBoardBtn}</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </NextLink>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                    {t.dashboard.targetsEyebrow}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
                    {t.dashboard.targetsTitle}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    {t.dashboard.targetsSubtitle}
                  </p>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
                  <MapPin aria-hidden="true" className="size-4" />
                </span>
              </div>

              {uncoveredAreas.length === 0 ? (
                <EmptyState
                  title={t.dashboard.targetsEmptyTitle}
                  description={t.dashboard.targetsEmptyDesc}
                />
              ) : (
                <ul className="flex flex-1 flex-col divide-y divide-separator/80">
                  {uncoveredAreas.slice(0, 5).map((area) => (
                    <li
                      key={area.areaId}
                      className="flex flex-col items-start gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <div className="w-full min-w-0 sm:w-auto sm:flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {area.name}
                        </p>
                        <p className="truncate text-xs text-muted tabular-nums">
                          {area.upazila}, {area.district} ·{" "}
                          {formatNumber(area.affectedHouseholds)}{" "}
                          {t.common.householdsLabel}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusChip status="uncovered" />
                        <NextLink
                          href={`/deliveries?area=${encodeURIComponent(area.areaId)}`}
                          className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex items-center gap-1`}
                        >
                          <Truck
                            aria-hidden="true"
                            className="size-3.5 text-accent"
                          />
                          <span>{t.dashboard.dispatchBtn}</span>
                        </NextLink>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap gap-2">
                <NextLink
                  href="/map"
                  className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex flex-1 items-center justify-center gap-1.5`}
                >
                  <MapIcon aria-hidden="true" className="size-3.5" />
                  <span>{t.dashboard.locateOnMapBtn}</span>
                </NextLink>
                <NextLink
                  href="/deliveries"
                  className={`${buttonVariants({ variant: "primary", size: "sm" })} inline-flex flex-1 items-center justify-center gap-1.5`}
                >
                  <Truck aria-hidden="true" className="size-3.5" />
                  <span>{t.dashboard.logDeliveryBtn}</span>
                </NextLink>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
