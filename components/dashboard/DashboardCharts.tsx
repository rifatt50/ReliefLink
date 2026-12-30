"use client";

import { useId } from "react";
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipPayloadEntry,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type {
  CategoryBreakdownPoint,
  DeliveryTimelinePoint,
} from "@/lib/domain/dashboard-metrics";
import {
  formatDigits,
  formatMessage,
  formatNumber,
  type Dictionary,
  type Locale,
} from "@/lib/i18n/dictionary";

interface CoverageStatusDonutChartProps {
  uncovered: number;
  partial: number;
  covered: number;
  overallCoveragePct: number;
  thresholdPct: number;
  windowDays: number;
  subtitle?: string;
}

interface DeliveryActivityChartProps {
  data: DeliveryTimelinePoint[];
  title?: string;
  subtitle?: string;
}

interface DeliveriesByCategoryChartProps {
  data: CategoryBreakdownPoint[];
  title?: string;
  subtitle?: string;
}

const CHART_COLORS = {
  accent: "#0e7490",
  uncovered: "#dc2626",
  partial: "#d97706",
  covered: "#16a34a",
  mutedRing: "#e2e8f0",
} as const;

interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly TooltipPayloadEntry[];
  t: Dictionary;
  locale: Locale;
}

function DonutTooltip({ active, payload, t, locale }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  if (!entry) return null;

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{String(entry.name ?? "")}</p>
      <p className="mt-0.5 text-muted tabular-nums">
        {formatMessage(
          t.charts.zonesCountFormat,
          { count: Number(entry.value ?? 0) },
          locale,
        )}
      </p>
    </div>
  );
}

function TimelineTooltip({ active, payload, t, locale }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const raw = payload[0]?.payload as DeliveryTimelinePoint | undefined;
  if (!raw) return null;

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2.5 text-xs shadow-md">
      <p className="font-display font-bold text-foreground">
        {formatDigits(raw.label, locale)}
      </p>
      <div className="mt-1.5 flex flex-col gap-1 tabular-nums">
        <span className="inline-flex items-center justify-between gap-4 text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ backgroundColor: CHART_COLORS.accent }}
            />
            {t.common.status.delivered}
          </span>
          <strong className="text-foreground">
            {formatNumber(raw.deliveredHouseholds, locale)}{" "}
            {t.common.householdsShort}
          </strong>
        </span>
        <span className="inline-flex items-center justify-between gap-4 text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ backgroundColor: CHART_COLORS.partial }}
            />
            {t.common.status.planned}
          </span>
          <strong className="text-foreground">
            {formatNumber(raw.plannedHouseholds, locale)}{" "}
            {t.common.householdsShort}
          </strong>
        </span>
        <span className="mt-0.5 border-t border-separator/80 pt-1 text-[11px] text-muted">
          {formatNumber(raw.dispatches, locale)}{" "}
          {raw.dispatches === 1
            ? t.charts.tooltipDispatchSingular
            : t.charts.tooltipDispatchPlural}
        </span>
      </div>
    </div>
  );
}

function CategoryTooltip({ active, payload, t, locale }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const raw = payload[0]?.payload as CategoryBreakdownPoint | undefined;
  if (!raw) return null;

  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2.5 text-xs shadow-md">
      <p className="font-display font-bold text-foreground">{raw.label}</p>
      <div className="mt-1.5 flex flex-col gap-1 text-muted tabular-nums">
        <span>
          {t.charts.tooltipHouseholdsLabel}{" "}
          <strong className="text-foreground">
            {formatNumber(raw.households, locale)}
          </strong>
        </span>
        <span>
          {t.charts.tooltipDispatchesLabel}{" "}
          <strong className="text-foreground">
            {formatNumber(raw.deliveries, locale)}
          </strong>
        </span>
        <span>
          {t.charts.tooltipUnitsLabel}{" "}
          <strong className="text-foreground">
            {formatNumber(raw.units, locale)}
          </strong>
        </span>
      </div>
    </div>
  );
}

export function CoverageStatusDonutChart({
  uncovered,
  partial,
  covered,
  overallCoveragePct,
  thresholdPct,
  windowDays,
  subtitle,
}: CoverageStatusDonutChartProps) {
  const { locale, t } = useLanguage();
  const totalZones = uncovered + partial + covered;
  const slices = [
    {
      key: "uncovered",
      name: t.common.status.uncovered,
      value: uncovered,
      color: CHART_COLORS.uncovered,
    },
    {
      key: "partial",
      name: t.common.status.partial,
      value: partial,
      color: CHART_COLORS.partial,
    },
    {
      key: "covered",
      name: t.common.status.covered,
      value: covered,
      color: CHART_COLORS.covered,
    },
  ];
  const nonZeroSlices = slices.filter((slice) => slice.value > 0);
  const chartData =
    nonZeroSlices.length > 0
      ? nonZeroSlices
      : [
          {
            key: "empty",
            name: t.charts.noZonesLabel,
            value: 1,
            color: CHART_COLORS.mutedRing,
          },
        ];

  return (
    <div className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
            {t.charts.coverageMixEyebrow}
          </span>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
            {t.charts.coverageStatusTitle}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {subtitle ?? t.charts.coverageStatusSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-muted tabular-nums">
            ≥{formatDigits(thresholdPct, locale)}% ·{" "}
            {locale === "bn"
              ? `${formatDigits(windowDays, locale)} দিন`
              : `${windowDays}d`}
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <PieChartIcon aria-hidden="true" className="size-4" />
          </span>
        </div>
      </div>

      <div className="relative h-[220px] w-full min-w-0">
        <ResponsiveContainer height={220} width="100%">
          <PieChart>
            <Pie
              animationDuration={450}
              cx="50%"
              cy="50%"
              data={chartData}
              dataKey="value"
              innerRadius={64}
              nameKey="name"
              outerRadius={88}
              paddingAngle={chartData.length > 1 ? 3 : 0}
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
            {totalZones > 0 ? (
              <Tooltip
                content={(props) => (
                  <DonutTooltip
                    active={props.active}
                    locale={locale}
                    payload={props.payload}
                    t={t}
                  />
                )}
              />
            ) : null}
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
            {formatDigits(overallCoveragePct, locale)}%
          </span>
          <span className="text-[11px] font-medium text-muted">
            {t.charts.reachedCenterLabel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 border-t border-separator/80 pt-3.5 text-xs tabular-nums sm:grid-cols-3">
        {slices.map((item) => (
          <div
            key={item.key}
            className="flex flex-row items-center justify-between gap-2 rounded-xl bg-surface-secondary/60 px-3 py-2 sm:flex-col sm:items-start sm:gap-0.5"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-display text-base font-bold text-foreground">
              {formatNumber(item.value, locale)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DeliveryActivityChart({
  data,
  title,
  subtitle,
}: DeliveryActivityChartProps) {
  const { locale, t } = useLanguage();
  const gradUid = useId().replace(/:/g, "");
  const deliveredGradId = `delivered-${gradUid}`;
  const plannedGradId = `planned-${gradUid}`;

  return (
    <div className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
            {t.charts.timelineEyebrow}
          </span>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
            {title ?? t.charts.timelineDefaultTitle}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {subtitle ?? t.charts.timelineDefaultSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 text-[11px] font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: CHART_COLORS.accent }}
              />
              {t.common.status.delivered}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: CHART_COLORS.partial }}
              />
              {t.common.status.planned}
            </span>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <TrendingUp aria-hidden="true" className="size-4" />
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-border bg-surface-secondary/50 px-4 text-center text-xs text-muted">
          {t.charts.timelineEmptyMsg}
        </div>
      ) : (
        <div className="h-[240px] w-full min-w-0">
          <ResponsiveContainer height={240} width="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id={deliveredGradId} x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={CHART_COLORS.accent}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor={CHART_COLORS.accent}
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient id={plannedGradId} x1="0" x2="0" y1="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={CHART_COLORS.partial}
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="95%"
                    stopColor={CHART_COLORS.partial}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                axisLine={false}
                dataKey="label"
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(val) => formatDigits(String(val), locale)}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(val) => formatNumber(Number(val), locale)}
                tickLine={false}
                width={44}
              />
              <Tooltip
                content={(props) => (
                  <TimelineTooltip
                    active={props.active}
                    locale={locale}
                    payload={props.payload}
                    t={t}
                  />
                )}
              />
              <Area
                activeDot={{ r: 4.5 }}
                dataKey="deliveredHouseholds"
                fill={`url(#${deliveredGradId})`}
                name={t.common.status.delivered}
                stroke={CHART_COLORS.accent}
                strokeWidth={2.25}
                type="monotone"
              />
              <Area
                activeDot={{ r: 4 }}
                dataKey="plannedHouseholds"
                fill={`url(#${plannedGradId})`}
                name={t.common.status.planned}
                stroke={CHART_COLORS.partial}
                strokeWidth={2}
                type="monotone"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function DeliveriesByCategoryChart({
  data,
  title,
  subtitle,
}: DeliveriesByCategoryChartProps) {
  const { locale, t } = useLanguage();
  const localizedData = data.map((entry) => ({
    ...entry,
    label: t.common.categories[entry.category] ?? entry.label,
  }));

  return (
    <div className="flex h-full min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
            {t.charts.categoryEyebrow}
          </span>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
            {title ?? t.charts.categoryDefaultTitle}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {subtitle ?? t.charts.categoryDefaultSubtitle}
          </p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <BarChart3 aria-hidden="true" className="size-4" />
        </span>
      </div>

      {localizedData.length === 0 ? (
        <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-border bg-surface-secondary/50 px-4 text-center text-xs text-muted">
          {t.charts.categoryEmptyMsg}
        </div>
      ) : (
        <div className="h-[250px] w-full min-w-0">
          <ResponsiveContainer height={250} width="100%">
            <BarChart
              data={localizedData}
              layout="vertical"
              margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                horizontal={false}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
              <XAxis
                allowDecimals={false}
                axisLine={false}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(val) => formatNumber(Number(val), locale)}
                tickLine={false}
                type="number"
              />
              <YAxis
                axisLine={false}
                dataKey="label"
                tick={{ fill: "#334155", fontSize: 10.5, fontWeight: 500 }}
                tickLine={false}
                type="category"
                width={92}
              />
              <Tooltip
                content={(props) => (
                  <CategoryTooltip
                    active={props.active}
                    locale={locale}
                    payload={props.payload}
                    t={t}
                  />
                )}
                cursor={{ fill: "rgba(14, 116, 144, 0.06)" }}
              />
              <Bar
                dataKey="households"
                fill={CHART_COLORS.accent}
                maxBarSize={24}
                name={t.common.householdsLabel}
                radius={[0, 8, 8, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
