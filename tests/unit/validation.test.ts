import { describe, expect, it } from "vitest";
import { loginSchema } from "@/lib/validation/auth";
import {
  checkConflictsSchema,
  createDeliverySchema,
} from "@/lib/validation/delivery";

const validAreaId = "22222222-2222-4222-8222-222222222201";

describe("delivery validation schemas (PRD F3)", () => {
  it("F3-a: accepts valid delivery submission", () => {
    const parsed = createDeliverySchema.safeParse({
      areaId: validAreaId,
      itemCategory: "food",
      quantity: "150",
      householdsReached: "100",
      deliveryDate: "2026-12-30",
      status: "delivered",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.quantity).toBe(150);
      expect(parsed.data.householdsReached).toBe(100);
    }
  });

  it("F3-b: rejects quantity <= 0 or missing/invalid area", () => {
    const zeroQty = createDeliverySchema.safeParse({
      areaId: validAreaId,
      itemCategory: "water",
      quantity: 0,
      householdsReached: 50,
      deliveryDate: "2026-12-30",
      status: "planned",
    });
    expect(zeroQty.success).toBe(false);

    const negativeQty = createDeliverySchema.safeParse({
      areaId: validAreaId,
      itemCategory: "water",
      quantity: -5,
      householdsReached: 50,
      deliveryDate: "2026-12-30",
      status: "planned",
    });
    expect(negativeQty.success).toBe(false);

    const missingArea = createDeliverySchema.safeParse({
      areaId: "",
      itemCategory: "water",
      quantity: 10,
      householdsReached: 10,
      deliveryDate: "2026-12-30",
      status: "planned",
    });
    expect(missingArea.success).toBe(false);
  });

  it("rejects negative or blank householdsReached", () => {
    const negativeHouseholds = createDeliverySchema.safeParse({
      areaId: validAreaId,
      itemCategory: "medicine",
      quantity: 20,
      householdsReached: -1,
      deliveryDate: "2026-12-30",
      status: "delivered",
    });
    expect(negativeHouseholds.success).toBe(false);

    const blankHouseholds = createDeliverySchema.safeParse({
      areaId: validAreaId,
      itemCategory: "medicine",
      quantity: 20,
      householdsReached: "",
      deliveryDate: "2026-12-30",
      status: "delivered",
    });
    expect(blankHouseholds.success).toBe(false);
  });

  it("validates conflict check and login inputs", () => {
    expect(checkConflictsSchema.safeParse({ areaId: validAreaId }).success).toBe(true);
    expect(checkConflictsSchema.safeParse({ areaId: "bad" }).success).toBe(false);

    expect(
      loginSchema.safeParse({
        email: "coord.a@relieflink.demo",
        password: "ReliefCoordA#2026",
      }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "123" }).success,
    ).toBe(false);
  });
});
