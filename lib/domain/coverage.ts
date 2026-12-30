import type {
  AreaCoverageSummary,
  CoverageStatus,
  PublicDashboardStats,
} from "./types";

export const DEFAULT_COVERAGE_WINDOW_DAYS = 7;
export const DEFAULT_COVERED_THRESHOLD_PCT = 70;

/** Computes integer coverage percentage clamped to 0..100. */
export function calculateCoveragePercent(
  householdsReached: number,
  affectedHouseholds: number,
): number {
  const safeReached = Math.max(0, householdsReached);
  if (affectedHouseholds <= 0) {
    return safeReached > 0 ? 100 : 0;
  }
  const rawPct = (safeReached / affectedHouseholds) * 100;
  return Math.min(100, Math.round(rawPct));
}

/**
 * Classifies area coverage using PRD A4 thresholds:
 * - Uncovered: 0 households reached (0%)
 * - Partial: >0 reached and below coveredThresholdPct (1–69% by default)
 * - Covered: >= coveredThresholdPct (70%+ by default)
 */
export function computeCoverageStatus(
  householdsReached: number,
  affectedHouseholds: number,
  coveredThresholdPct = DEFAULT_COVERED_THRESHOLD_PCT,
): CoverageStatus {
  const safeReached = Math.max(0, householdsReached);
  if (safeReached === 0) {
    return "uncovered";
  }
  if (affectedHouseholds <= 0) {
    return "covered";
  }

  const exactPct = (safeReached / affectedHouseholds) * 100;
  return exactPct >= coveredThresholdPct ? "covered" : "partial";
}

/** Aggregates public dashboard KPIs from per-area coverage summaries. */
export function summarizeCoverageStats(
  areas: AreaCoverageSummary[],
  activeOrganizationsCount: number,
  windowDays = DEFAULT_COVERAGE_WINDOW_DAYS,
  thresholdPct = DEFAULT_COVERED_THRESHOLD_PCT,
): PublicDashboardStats {
  let deliveredCount = 0;
  let plannedCount = 0;
  let totalHouseholdsReached = 0;
  let totalAffectedHouseholds = 0;
  const statusCounts: Record<CoverageStatus, number> = {
    uncovered: 0,
    partial: 0,
    covered: 0,
  };

  for (const area of areas) {
    deliveredCount += area.deliveredCount;
    plannedCount += area.plannedCount;
    totalHouseholdsReached += area.householdsReached;
    totalAffectedHouseholds += area.affectedHouseholds;
    statusCounts[area.status]++;
  }

  return {
    totalDeliveries: deliveredCount + plannedCount,
    deliveredCount,
    plannedCount,
    totalHouseholdsReached,
    totalAffectedHouseholds,
    overallCoveragePct: calculateCoveragePercent(
      totalHouseholdsReached,
      totalAffectedHouseholds,
    ),
    statusCounts,
    activeOrganizationsCount,
    windowDays,
    thresholdPct,
  };
}
