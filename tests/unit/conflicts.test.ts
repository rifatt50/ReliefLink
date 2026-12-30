import { describe, expect, it } from "vitest";
import { detectDeliveryConflicts } from "@/lib/domain/conflicts";
import type { ConflictEntry } from "@/lib/domain/types";

const orgA = "11111111-1111-4111-8111-111111111101";
const orgB = "11111111-1111-4111-8111-111111111102";
const areaId = "22222222-2222-4222-8222-222222222201";

const orgAPlanned: ConflictEntry = {
  id: "33333333-3333-4333-8333-333333333307",
  orgId: orgA,
  orgName: "Feni Youth Relief Network",
  itemCategory: "hygiene",
  quantity: 120,
  householdsReached: 120,
  deliveryDate: "2026-12-31",
};

describe("duplicate warning detection (PRD F5)", () => {
  it("F5-a: warns when another organization has a planned delivery in the area", () => {
    const result = detectDeliveryConflicts({
      areaId,
      areaName: "Fulgazi Bazar",
      areaStatus: "partial",
      coveragePct: 35,
      callerOrgId: orgB,
      plannedDeliveries: [orgAPlanned],
    });

    expect(result.hasConflicts).toBe(true);
    expect(result.reasons).toEqual(["other_org_planned"]);
    expect(result.conflictingDeliveries).toHaveLength(1);
    expect(result.conflictingDeliveries[0]?.orgName).toBe(
      "Feni Youth Relief Network",
    );
  });

  it("does not treat caller organization's own planned entry as a cross-org conflict", () => {
    const result = detectDeliveryConflicts({
      areaId,
      areaName: "Fulgazi Bazar",
      areaStatus: "partial",
      coveragePct: 35,
      callerOrgId: orgA,
      plannedDeliveries: [orgAPlanned],
    });

    expect(result.hasConflicts).toBe(false);
    expect(result.reasons).toEqual([]);
    expect(result.conflictingDeliveries).toHaveLength(0);
  });

  it("warns when area is already covered even without planned deliveries", () => {
    const result = detectDeliveryConflicts({
      areaId,
      areaName: "Chhagalnaiya Highway",
      areaStatus: "covered",
      coveragePct: 89,
      callerOrgId: orgB,
      plannedDeliveries: [],
    });

    expect(result.hasConflicts).toBe(true);
    expect(result.reasons).toEqual(["area_already_covered"]);
  });

  it("F5-b: returns no conflict for uncovered area with no planned entries", () => {
    const result = detectDeliveryConflicts({
      areaId,
      areaName: "Sonagazi Char Darbesh",
      areaStatus: "uncovered",
      coveragePct: 0,
      callerOrgId: orgA,
      plannedDeliveries: [],
    });

    expect(result.hasConflicts).toBe(false);
    expect(result.reasons).toEqual([]);
    expect(result.conflictingDeliveries).toEqual([]);
  });
});
