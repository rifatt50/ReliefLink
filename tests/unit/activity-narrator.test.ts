import { describe, expect, it } from "vitest";
import {
  ACTIVITY_ACTIONS,
  formatActivityTimestamp,
  narrateActivity,
  type ActivityAction,
  type ActivityEntityType,
  type ActivityLogItem,
} from "@/lib/domain/activity";

function entityTypeForAction(action: ActivityAction): ActivityEntityType {
  if (action.startsWith("delivery_")) return "delivery";
  if (action.startsWith("exchange_")) return "exchange_post";
  if (action.startsWith("area_")) return "area";
  if (action.startsWith("org_")) return "organization";
  if (action.startsWith("user_")) return "user";
  return "settings";
}

function buildSampleEntry(action: ActivityAction): ActivityLogItem {
  return {
    id: `test-${action}`,
    actorId: "00000000-0000-4000-8000-000000000001",
    actorName: action.startsWith("area_") ||
      action.startsWith("org_") ||
      action.startsWith("user_") ||
      action === "settings_updated"
      ? "Nadia Rahman"
      : "Tariqul Islam",
    actorEmail: "coord.a@relieflink.demo",
    actorRole: action === "settings_updated" ? "admin" : "coordinator",
    orgId: "11111111-1111-4111-8111-111111111101",
    orgName: "Feni Youth Relief Network",
    action,
    entityType: entityTypeForAction(action),
    entityId: "33333333-3333-4333-8333-333333333301",
    metadata: {
      areaName: "Box Mahmud Interior",
      district: "Feni",
      itemCategory: "food",
      quantity: 150,
      householdsReached: 120,
      status: "planned",
      deliveryDate: "2026-12-31",
      postType: "offer",
      ownerOrgName: "Coastal Care Bangladesh",
      targetOrgName: "Feni Youth Relief Network",
      targetOrgType: "NGO",
      affectedHouseholds: 260,
      targetUserName: "Mahmud Hasan",
      targetUserRole: "volunteer",
      coverageWindowDays: 7,
      coveredThresholdPct: 70,
    },
    createdAt: "2026-12-30T19:08:00.000Z",
  };
}

describe("bilingual activity narrator & audit formatting", () => {
  it("produces clean non-empty EN and BN narration for all 19 activity actions", () => {
    for (const action of ACTIVITY_ACTIONS) {
      const entry = buildSampleEntry(action);

      const en = narrateActivity(entry, "en");
      expect(en.title.trim().length, `Empty EN title for ${action}`).toBeGreaterThan(0);
      expect(en.sentence.trim().length, `Empty EN sentence for ${action}`).toBeGreaterThan(0);
      expect(en.entityLabel.trim().length).toBeGreaterThan(0);
      expect(en.sentence).not.toContain("{");
      expect(en.sentence).not.toContain("undefined");

      const bn = narrateActivity(entry, "bn");
      expect(bn.title.trim().length, `Empty BN title for ${action}`).toBeGreaterThan(0);
      expect(bn.sentence.trim().length, `Empty BN sentence for ${action}`).toBeGreaterThan(0);
      expect(bn.entityLabel.trim().length).toBeGreaterThan(0);
      expect(bn.sentence).not.toContain("{");
      expect(bn.sentence).not.toContain("undefined");
      expect(
        bn.sentence,
        `ASCII digits leaked in BN sentence for ${action}: ${bn.sentence}`,
      ).not.toMatch(/[0-9]/);
    }
  });

  it("formats quantities in Bengali numerals for Bangla delivery and settings narration", () => {
    const deliveryBn = narrateActivity(buildSampleEntry("delivery_created"), "bn");
    expect(deliveryBn.sentence).toContain("১৫০");
    expect(deliveryBn.sentence).toContain("১২০");

    const settingsBn = narrateActivity(buildSampleEntry("settings_updated"), "bn");
    expect(settingsBn.sentence).toContain("৭");
    expect(settingsBn.sentence).toContain("৭০%");
  });

  it("formats timestamps consistently for Asia/Dhaka in EN and BN", () => {
    const iso = "2026-12-30T19:08:00.000Z"; // 01:08 AM Asia/Dhaka on Dec 31
    expect(formatActivityTimestamp(iso, "en")).toBe("31/12/2026, 1:08 AM");

    const bnFormatted = formatActivityTimestamp(iso, "bn");
    expect(bnFormatted).toContain("৩১/১২/২০২৬");
    expect(bnFormatted).toContain("১:০৮");
    expect(bnFormatted).not.toMatch(/[0-9]/);
  });
});
