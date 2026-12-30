import { z } from "zod";
import { DELIVERY_STATUSES, ITEM_CATEGORIES } from "@/lib/domain/types";
import { parseRequiredInt } from "./helpers";

export const createDeliverySchema = z.object({
  areaId: z.string().uuid("Select a valid target area."),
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
  status: z.enum(DELIVERY_STATUSES, {
    error: "Select Planned or Delivered.",
  }),
  orgId: z.string().uuid("Select a valid organization.").optional(),
});

export const checkConflictsSchema = z.object({
  areaId: z.string().uuid("Select a valid target area."),
});

export const markDeliveredSchema = z.object({
  deliveryId: z.string().uuid("Invalid delivery ID."),
});

export type CreateDeliveryInput = z.infer<typeof createDeliverySchema>;
