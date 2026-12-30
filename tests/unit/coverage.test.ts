import { describe, expect, it } from "vitest";
import {
  calculateCoveragePercent,
  computeCoverageStatus,
  summarizeCoverageStats,
} from "@/lib/domain/coverage";
import type { AreaCoverageSummary } from "@/lib/domain/types";

describe("coverage rules (PRD A4)", () => {
  it("returns uncovered when 0 households are reached", () => {
    expect(calculateCoveragePercent(0, 500)).toBe(0);
    expect(computeCoverageStatus(0, 500)).toBe("uncovered");
  });

  it("returns partial for small positive counts and up to 69%", () => {
    expect(computeCoverageStatus(1, 1000)).toBe("partial");
    expect(calculateCoveragePercent(69, 100)).toBe(69);
    expect(computeCoverageStatus(69, 100)).toBe("partial");
    expect(computeCoverageStatus(699, 1000)).toBe("partial");
  });

  it("returns covered at exact 70% threshold and above", () => {
    expect(calculateCoveragePercent(70, 100)).toBe(70);
    expect(computeCoverageStatus(70, 100)).toBe("covered");
    expect(calculateCoveragePercent(150, 100)).toBe(100);
    expect(computeCoverageStatus(150, 100)).toBe("covered");
  });

  it("handles zero affected households and custom thresholds cleanly", () => {
    expect(computeCoverageStatus(0, 0)).toBe("uncovered");
    expect(computeCoverageStatus(10, 0)).toBe("covered");
    expect(computeCoverageStatus(50, 100, 50)).toBe("covered");
    expect(computeCoverageStatus(49, 100, 50)).toBe("partial");
  });

  it("summarizes public dashboard stats accurately across areas (F7-a)", () => {
    const sampleAreas: AreaCoverageSummary[] = [
      {
        areaId: "1",
        name: "Area 1",
        upazila: "U1",
        district: "Feni",
        lat: 23.1,
        lng: 91.4,
        affectedHouseholds: 100,
        householdsReached: 0,
        deliveredCount: 0,
        plannedCount: 1,
        coveragePct: 0,
        status: "uncovered",
      },
      {
        areaId: "2",
        name: "Area 2",
        upazila: "U2",
        district: "Feni",
        lat: 23.2,
        lng: 91.5,
        affectedHouseholds: 200,
        householdsReached: 80,
        deliveredCount: 1,
        plannedCount: 1,
        coveragePct: 40,
        status: "partial",
      },
      {
        areaId: "3",
        name: "Area 3",
        upazila: "U3",
        district: "Noakhali",
        lat: 22.8,
        lng: 91.2,
        affectedHouseholds: 200,
        householdsReached: 170,
        deliveredCount: 2,
        plannedCount: 0,
        coveragePct: 85,
        status: "covered",
      },
    ];

    const stats = summarizeCoverageStats(sampleAreas, 5, 7, 70);
    expect(stats).toEqual({
      totalDeliveries: 5,
      deliveredCount: 3,
      plannedCount: 2,
      totalHouseholdsReached: 250,
      totalAffectedHouseholds: 500,
      overallCoveragePct: 50,
      statusCounts: { uncovered: 1, partial: 1, covered: 1 },
      activeOrganizationsCount: 5,
      windowDays: 7,
      thresholdPct: 70,
    });
  });
});
