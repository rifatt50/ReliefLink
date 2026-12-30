import "server-only";
import type {
  ExchangePostItem,
  ItemCategory,
  PostStatus,
  PostType,
  SessionContext,
} from "@/lib/domain/types";
import { recordActivity } from "@/lib/services/activity";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { collectFieldErrors } from "@/lib/validation/helpers";
import {
  createExchangePostSchema,
  exchangePostIdSchema,
} from "@/lib/validation/exchange";

interface ExchangePostRow {
  id: string;
  type: PostType;
  org_id: string;
  area_id: string | null;
  item_category: ItemCategory;
  quantity: number;
  status: PostStatus;
  claimed_by_org_id: string | null;
  created_at: string;
  org: { name: string } | { name: string }[] | null;
  claimed_org: { name: string } | { name: string }[] | null;
  areas:
    | { name: string; district: string }
    | { name: string; district: string }[]
    | null;
}

/** Fetches all resource exchange posts (offers and requests) ordered newest first. */
export async function getExchangePosts(): Promise<ExchangePostItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("exchange_posts")
    .select(
      "id, type, org_id, area_id, item_category, quantity, status, claimed_by_org_id, created_at, org:organizations!exchange_posts_org_id_fkey(name), claimed_org:organizations!exchange_posts_claimed_by_org_id_fkey(name), areas(name, district)",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed loading exchange posts: ${error.message}`);
  }

  return ((data ?? []) as ExchangePostRow[]).map((row) => {
    const org = unwrapSingle(row.org);
    const claimedOrg = unwrapSingle(row.claimed_org);
    const area = unwrapSingle(row.areas);

    return {
      id: row.id,
      type: row.type,
      orgId: row.org_id,
      orgName: org?.name ?? "Unknown organization",
      areaId: row.area_id,
      areaName: area?.name ?? null,
      district: area?.district ?? null,
      itemCategory: row.item_category,
      quantity: row.quantity,
      status: row.status,
      claimedByOrgId: row.claimed_by_org_id,
      claimedByOrgName: claimedOrg?.name ?? null,
      createdAt: row.created_at,
    };
  });
}

/** Creates an open resource Offer or Request post for the coordinator's organization (or Admin-selected org). */
export async function createExchangePost(
  rawInput: unknown,
  session: SessionContext,
): Promise<
  | { ok: true; data: { id: string } }
  | {
      ok: false;
      status: 400 | 403 | 500;
      error: string;
      fieldErrors?: Record<string, string[]>;
    }
> {
  const parsed = createExchangePostSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? "Invalid exchange post input.",
      fieldErrors: collectFieldErrors(parsed.error),
    };
  }

  const targetOrgId =
    session.role === "admin"
      ? (parsed.data.orgId ?? session.orgId)
      : session.orgId;

  if (!targetOrgId) {
    return {
      ok: false,
      status: 400,
      error: "Select an organization for this post.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("exchange_posts")
    .insert({
      type: parsed.data.type,
      org_id: targetOrgId,
      area_id: parsed.data.areaId ?? null,
      item_category: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      status: "open",
      claimed_by_org_id: null,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !data) {
    return {
      ok: false,
      status: error?.code === "42501" ? 403 : 500,
      error: error?.message ?? "Could not create exchange post.",
    };
  }

  let areaInfo: { name: string; district: string } | null = null;
  if (parsed.data.areaId) {
    const { data: areaRow } = await supabase
      .from("areas")
      .select("name, district")
      .eq("id", parsed.data.areaId)
      .maybeSingle<{ name: string; district: string }>();
    areaInfo = areaRow ?? null;
  }

  await recordActivity({
    actor: session,
    action: "exchange_created",
    entityType: "exchange_post",
    entityId: data.id,
    orgId: targetOrgId,
    metadata: {
      postType: parsed.data.type,
      itemCategory: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      areaName: areaInfo?.name,
      district: areaInfo?.district,
    },
  });

  return { ok: true, data };
}

/** Claims another organization's open exchange post via the claim_post RPC. */
export async function claimExchangePost(
  postId: string,
  session: SessionContext,
): Promise<
  | { ok: true; data: { id: string; status: PostStatus } }
  | { ok: false; status: 400 | 403 | 404 | 500; error: string }
> {
  const parsed = exchangePostIdSchema.safeParse({ postId });
  if (!parsed.success) {
    return { ok: false, status: 400, error: "Invalid post ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: postRow } = await supabase
    .from("exchange_posts")
    .select(
      "type, org_id, item_category, quantity, areas(name, district), org:organizations!exchange_posts_org_id_fkey(name)",
    )
    .eq("id", parsed.data.postId)
    .maybeSingle<{
      type: PostType;
      org_id: string;
      item_category: ItemCategory;
      quantity: number;
      areas:
        | { name: string; district: string }
        | { name: string; district: string }[]
        | null;
      org: { name: string } | { name: string }[] | null;
    }>();

  const { data, error } = await supabase
    .rpc("claim_post", { p_post_id: parsed.data.postId })
    .single<{ id: string; status: PostStatus }>();

  if (error || !data) {
    const status =
      error?.code === "42501"
        ? 403
        : error?.code === "P0002"
          ? 404
          : error?.code === "22023"
            ? 400
            : 500;
    return {
      ok: false,
      status,
      error: error?.message ?? "Unable to claim post.",
    };
  }

  const area = postRow ? unwrapSingle(postRow.areas) : null;
  const ownerOrg = postRow ? unwrapSingle(postRow.org) : null;
  await recordActivity({
    actor: session,
    action: "exchange_claimed",
    entityType: "exchange_post",
    entityId: data.id,
    orgId: session.orgId ?? postRow?.org_id ?? null,
    metadata: {
      postType: postRow?.type,
      itemCategory: postRow?.item_category,
      quantity: postRow?.quantity,
      areaName: area?.name,
      district: area?.district,
      ownerOrgName: ownerOrg?.name,
    },
  });

  return { ok: true, data };
}

/** Marks the caller organization's claimed exchange post as fulfilled via the fulfill_post RPC. */
export async function fulfillExchangePost(
  postId: string,
  session: SessionContext,
): Promise<
  | { ok: true; data: { id: string; status: PostStatus } }
  | { ok: false; status: 400 | 403 | 404 | 500; error: string }
> {
  const parsed = exchangePostIdSchema.safeParse({ postId });
  if (!parsed.success) {
    return { ok: false, status: 400, error: "Invalid post ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: postRow } = await supabase
    .from("exchange_posts")
    .select(
      "type, org_id, item_category, quantity, areas(name, district), org:organizations!exchange_posts_org_id_fkey(name)",
    )
    .eq("id", parsed.data.postId)
    .maybeSingle<{
      type: PostType;
      org_id: string;
      item_category: ItemCategory;
      quantity: number;
      areas:
        | { name: string; district: string }
        | { name: string; district: string }[]
        | null;
      org: { name: string } | { name: string }[] | null;
    }>();

  const { data, error } = await supabase
    .rpc("fulfill_post", { p_post_id: parsed.data.postId })
    .single<{ id: string; status: PostStatus }>();

  if (error || !data) {
    const status =
      error?.code === "42501"
        ? 403
        : error?.code === "P0002"
          ? 404
          : error?.code === "22023"
            ? 400
            : 500;
    return {
      ok: false,
      status,
      error: error?.message ?? "Unable to mark post fulfilled.",
    };
  }

  const area = postRow ? unwrapSingle(postRow.areas) : null;
  const ownerOrg = postRow ? unwrapSingle(postRow.org) : null;
  await recordActivity({
    actor: session,
    action: "exchange_fulfilled",
    entityType: "exchange_post",
    entityId: data.id,
    orgId: postRow?.org_id ?? session.orgId,
    orgName: ownerOrg?.name ?? null,
    metadata: {
      postType: postRow?.type,
      itemCategory: postRow?.item_category,
      quantity: postRow?.quantity,
      areaName: area?.name,
      district: area?.district,
    },
  });

  return { ok: true, data };
}
