import { z } from "zod";
import {
  DELIVERY_STATUSES,
  ITEM_CATEGORIES,
  POST_STATUSES,
  POST_TYPES,
} from "@/lib/domain/types";
import { parseRequiredInt, parseRequiredNumber } from "./helpers";

const USER_ROLES = ["admin", "coordinator", "volunteer"] as const;

export const areaSchema = z.object({
  name: z.string().trim().min(1, "Area name is required."),
  upazila: z.string().trim().min(1, "Upazila is required."),
  district: z.string().trim().min(1, "District is required."),
  lat: parseRequiredNumber("Latitude").refine(
    (n) => n >= -90 && n <= 90,
    "Latitude must be between -90 and 90.",
  ),
  lng: parseRequiredNumber("Longitude").refine(
    (n) => n >= -180 && n <= 180,
    "Longitude must be between -180 and 180.",
  ),
  affectedHouseholds: parseRequiredInt("Affected households").refine(
    (n) => n >= 0,
    "Affected households cannot be negative.",
  ),
});

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Organization name is required."),
  type: z.string().trim().min(1, "Organization type is required."),
});

function validateRoleOrgPair(
  data: { role: (typeof USER_ROLES)[number]; orgId?: string | null },
  ctx: z.RefinementCtx,
) {
  if (data.role !== "admin" && !data.orgId) {
    ctx.addIssue({
      code: "custom",
      path: ["orgId"],
      message: "Non-admin users must belong to an organization.",
    });
  }
}

export const adminUserCreateSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters."),
    fullName: z.string().trim().min(1, "Full name is required."),
    role: z.enum(USER_ROLES),
    orgId: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? null : val),
      z.string().uuid("Select a valid organization.").nullable().optional(),
    ),
  })
  .superRefine(validateRoleOrgPair);

export const adminUserUpdateSchema = z
  .object({
    userId: z.string().uuid("Invalid user ID."),
    fullName: z.string().trim().min(1, "Full name is required."),
    role: z.enum(USER_ROLES),
    orgId: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? null : val),
      z.string().uuid("Select a valid organization.").nullable().optional(),
    ),
    password: z.preprocess(
      (val) =>
        typeof val === "string" && val.trim() === "" ? undefined : val,
      z
        .string()
        .min(8, "New password must be at least 8 characters.")
        .optional(),
    ),
  })
  .superRefine(validateRoleOrgPair);

export const adminDeliveryUpdateSchema = z.object({
  id: z.string().uuid("Invalid delivery ID."),
  areaId: z.string().uuid("Select a valid area.").optional(),
  orgId: z.string().uuid("Select a valid organization.").optional(),
  itemCategory: z.enum(ITEM_CATEGORIES, {
    error: "Select a valid item category.",
  }),
  quantity: parseRequiredInt("Quantity").refine(
    (n) => n > 0,
    "Quantity must be greater than 0.",
  ),
  householdsReached: parseRequiredInt("Households reached").refine(
    (n) => n >= 0,
    "Households reached cannot be negative.",
  ),
  deliveryDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date (YYYY-MM-DD)."),
  status: z.enum(DELIVERY_STATUSES),
});

export const adminExchangeUpdateSchema = z
  .object({
    id: z.string().uuid("Invalid exchange post ID."),
    type: z.enum(POST_TYPES),
    orgId: z.string().uuid("Select a valid organization."),
    areaId: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? null : val),
      z.string().uuid("Select a valid area.").nullable().optional(),
    ),
    itemCategory: z.enum(ITEM_CATEGORIES, {
      error: "Select a valid item category.",
    }),
    quantity: parseRequiredInt("Quantity").refine(
      (n) => n > 0,
      "Quantity must be greater than 0.",
    ),
    status: z.enum(POST_STATUSES),
    claimedByOrgId: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? null : val),
      z
        .string()
        .uuid("Select a valid claiming organization.")
        .nullable()
        .optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.status !== "open" && !data.claimedByOrgId) {
      ctx.addIssue({
        code: "custom",
        path: ["claimedByOrgId"],
        message:
          "Select the claiming organization when status is Claimed or Fulfilled.",
      });
    }
    if (data.status !== "open" && data.claimedByOrgId === data.orgId) {
      ctx.addIssue({
        code: "custom",
        path: ["claimedByOrgId"],
        message: "Claiming organization must differ from posting organization.",
      });
    }
  });

export const appSettingsSchema = z.object({
  coverageWindowDays: parseRequiredInt("Coverage window (days)").refine(
    (n) => n >= 1 && n <= 90,
    "Coverage window must be between 1 and 90 days.",
  ),
  coveredThresholdPct: parseRequiredInt("Covered threshold (%)").refine(
    (n) => n >= 1 && n <= 100,
    "Covered threshold must be between 1% and 100%.",
  ),
});

export type AreaInput = z.infer<typeof areaSchema>;
export type OrganizationInput = z.infer<typeof organizationSchema>;
export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
export type AdminDeliveryUpdateInput = z.infer<
  typeof adminDeliveryUpdateSchema
>;
export type AdminExchangeUpdateInput = z.infer<
  typeof adminExchangeUpdateSchema
>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;
