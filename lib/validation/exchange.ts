import { z } from "zod";
import { ITEM_CATEGORIES, POST_TYPES } from "@/lib/domain/types";
import { parseRequiredInt } from "./helpers";

export const createExchangePostSchema = z.object({
  type: z.enum(POST_TYPES, {
    error: "Select Offer or Request.",
  }),
  itemCategory: z.enum(ITEM_CATEGORIES, {
    error: "Select a valid item category.",
  }),
  quantity: parseRequiredInt("Quantity").refine(
    (n) => n > 0,
    "Quantity must be greater than 0.",
  ),
  areaId: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().uuid("Select a valid area.").nullable().optional(),
  ),
  orgId: z.string().uuid("Select a valid organization.").optional(),
});

export const exchangePostIdSchema = z.object({
  postId: z.string().uuid("Invalid exchange post ID."),
});

export type CreateExchangePostInput = z.infer<typeof createExchangePostSchema>;
