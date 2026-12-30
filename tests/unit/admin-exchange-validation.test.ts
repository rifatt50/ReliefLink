import { describe, expect, it } from "vitest";
import {
  adminDeliveryUpdateSchema,
  adminExchangeUpdateSchema,
  adminUserCreateSchema,
  adminUserUpdateSchema,
  appSettingsSchema,
  areaSchema,
  organizationSchema,
} from "@/lib/validation/admin";
import { createExchangePostSchema } from "@/lib/validation/exchange";

const sampleOrgId = "11111111-1111-4111-8111-111111111101";
const sampleAreaId = "22222222-2222-4222-8222-222222222201";

describe("admin validation schemas (PRD F2)", () => {
  it("F2-a: accepts valid area payload", () => {
    const parsed = areaSchema.safeParse({
      name: "Kazirbag Union",
      upazila: "Feni Sadar",
      district: "Feni",
      lat: "23.02",
      lng: "91.41",
      affectedHouseholds: "300",
    });
    expect(parsed.success).toBe(true);
  });

  it("F2-b: rejects empty area name, negative households, or invalid coordinates", () => {
    expect(
      areaSchema.safeParse({
        name: "   ",
        upazila: "Feni Sadar",
        district: "Feni",
        lat: 23.02,
        lng: 91.41,
        affectedHouseholds: 100,
      }).success,
    ).toBe(false);

    expect(
      areaSchema.safeParse({
        name: "Valid Area",
        upazila: "Feni Sadar",
        district: "Feni",
        lat: 23.02,
        lng: 91.41,
        affectedHouseholds: -10,
      }).success,
    ).toBe(false);

    expect(
      areaSchema.safeParse({
        name: "Valid Area",
        upazila: "Feni Sadar",
        district: "Feni",
        lat: 95,
        lng: 91.41,
        affectedHouseholds: 10,
      }).success,
    ).toBe(false);
  });

  it("validates organization, user role/org rules, delivery edit, and settings", () => {
    expect(
      organizationSchema.safeParse({ name: "Test Relief Org", type: "NGO" })
        .success,
    ).toBe(true);
    expect(
      organizationSchema.safeParse({ name: "", type: "NGO" }).success,
    ).toBe(false);

    expect(
      adminUserCreateSchema.safeParse({
        email: "new.coord@relieflink.demo",
        password: "StrongPassword#2026",
        fullName: "New Coordinator",
        role: "coordinator",
        orgId: null,
      }).success,
    ).toBe(false);

    expect(
      adminUserCreateSchema.safeParse({
        email: "new.admin@relieflink.demo",
        password: "StrongPassword#2026",
        fullName: "New Admin",
        role: "admin",
        orgId: null,
      }).success,
    ).toBe(true);

    expect(
      adminDeliveryUpdateSchema.safeParse({
        id: sampleOrgId,
        itemCategory: "food",
        quantity: 25,
        householdsReached: 20,
        deliveryDate: "2026-12-30",
        status: "delivered",
      }).success,
    ).toBe(true);

    expect(
      appSettingsSchema.safeParse({
        coverageWindowDays: 7,
        coveredThresholdPct: 70,
      }).success,
    ).toBe(true);
    expect(
      appSettingsSchema.safeParse({
        coverageWindowDays: 0,
        coveredThresholdPct: 110,
      }).success,
    ).toBe(false);
  });
});

describe("resource exchange validation (PRD F6)", () => {
  it("F6-a: accepts valid offer or request and rejects quantity <= 0", () => {
    expect(
      createExchangePostSchema.safeParse({
        type: "offer",
        itemCategory: "water",
        quantity: "200",
        areaId: sampleAreaId,
      }).success,
    ).toBe(true);

    expect(
      createExchangePostSchema.safeParse({
        type: "request",
        itemCategory: "medicine",
        quantity: 50,
        areaId: "",
      }).success,
    ).toBe(true);

    expect(
      createExchangePostSchema.safeParse({
        type: "offer",
        itemCategory: "water",
        quantity: 0,
        areaId: sampleAreaId,
      }).success,
    ).toBe(false);
  });

  it("validates admin exchange post edit, delivery reassignment, and optional user password reset", () => {
    const secondOrgId = "11111111-1111-4111-8111-111111111102";

    expect(
      adminExchangeUpdateSchema.safeParse({
        id: sampleAreaId,
        type: "offer",
        orgId: sampleOrgId,
        areaId: null,
        itemCategory: "medicine",
        quantity: 40,
        status: "claimed",
        claimedByOrgId: secondOrgId,
      }).success,
    ).toBe(true);

    expect(
      adminExchangeUpdateSchema.safeParse({
        id: sampleAreaId,
        type: "offer",
        orgId: sampleOrgId,
        areaId: sampleAreaId,
        itemCategory: "medicine",
        quantity: 40,
        status: "claimed",
        claimedByOrgId: sampleOrgId,
      }).success,
    ).toBe(false);

    expect(
      adminDeliveryUpdateSchema.safeParse({
        id: sampleOrgId,
        areaId: sampleAreaId,
        orgId: secondOrgId,
        itemCategory: "water",
        quantity: 60,
        householdsReached: 55,
        deliveryDate: "2026-12-30",
        status: "delivered",
      }).success,
    ).toBe(true);

    expect(
      adminUserUpdateSchema.safeParse({
        userId: sampleOrgId,
        fullName: "Nadia Rahman",
        role: "admin",
        orgId: null,
        password: "",
      }).success,
    ).toBe(true);

    expect(
      adminUserUpdateSchema.safeParse({
        userId: sampleOrgId,
        fullName: "Nadia Rahman",
        role: "admin",
        orgId: null,
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      adminUserUpdateSchema.safeParse({
        userId: sampleOrgId,
        fullName: "Nadia Rahman",
        role: "admin",
        orgId: null,
        password: "NewStrongPassword#2026",
      }).success,
    ).toBe(true);
  });
});
