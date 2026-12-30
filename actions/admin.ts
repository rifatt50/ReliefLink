"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSessionRole } from "@/lib/auth/session";
import type { ItemCategory, PostType, UserRole } from "@/lib/domain/types";
import { recordActivity } from "@/lib/services/activity";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adminDeliveryUpdateSchema,
  adminExchangeUpdateSchema,
  adminUserCreateSchema,
  adminUserUpdateSchema,
  appSettingsSchema,
  areaSchema,
  organizationSchema,
} from "@/lib/validation/admin";
import { collectFieldErrors } from "@/lib/validation/helpers";

export type AdminActionResult<T = undefined> =
  | { ok: true; data?: T }
  | {
      ok: false;
      status: 400 | 401 | 403 | 404 | 500;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

const uuidSchema = z.string().uuid("Invalid record ID.");

function revalidateAllRoutes() {
  revalidatePath("/");
  revalidatePath("/map");
  revalidatePath("/dashboard");
  revalidatePath("/deliveries");
  revalidatePath("/exchange");
  revalidatePath("/activity");
  revalidatePath("/admin");
  revalidatePath("/admin/areas");
  revalidatePath("/admin/organizations");
  revalidatePath("/admin/users");
  revalidatePath("/admin/deliveries");
  revalidatePath("/admin/exchange");
  revalidatePath("/admin/activity");
}

function validateInput<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
): { ok: true; data: z.infer<S> } | { ok: false; res: AdminActionResult } {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      res: {
        ok: false,
        status: 400,
        error: parsed.error.issues[0]?.message ?? "Invalid input.",
        fieldErrors: collectFieldErrors(parsed.error),
      },
    };
  }
  return { ok: true, data: parsed.data };
}

/* -------------------------------------------------------------------------- */
/* Areas CRUD                                                                 */
/* -------------------------------------------------------------------------- */

export async function createAreaAction(
  input: unknown,
): Promise<AdminActionResult<{ id: string }>> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(areaSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("areas")
    .insert({
      name: validated.data.name,
      upazila: validated.data.upazila,
      district: validated.data.district,
      lat: validated.data.lat,
      lng: validated.data.lng,
      affected_households: validated.data.affectedHouseholds,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !data) {
    return { ok: false, status: 400, error: error?.message ?? "Failed creating area." };
  }

  await recordActivity({
    actor: auth.session,
    action: "area_created",
    entityType: "area",
    entityId: data.id,
    orgId: null,
    metadata: {
      areaName: validated.data.name,
      upazila: validated.data.upazila,
      district: validated.data.district,
      affectedHouseholds: validated.data.affectedHouseholds,
    },
  });

  revalidateAllRoutes();
  return { ok: true, data };
}

export async function updateAreaAction(
  id: string,
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid area ID." };
  }
  const validated = validateInput(areaSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("areas")
    .update({
      name: validated.data.name,
      upazila: validated.data.upazila,
      district: validated.data.district,
      lat: validated.data.lat,
      lng: validated.data.lng,
      affected_households: validated.data.affectedHouseholds,
    })
    .eq("id", id);

  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "area_updated",
    entityType: "area",
    entityId: id,
    orgId: null,
    metadata: {
      areaName: validated.data.name,
      upazila: validated.data.upazila,
      district: validated.data.district,
      affectedHouseholds: validated.data.affectedHouseholds,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function deleteAreaAction(id: string): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid area ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("areas")
    .select("name, upazila, district")
    .eq("id", id)
    .maybeSingle<{ name: string; upazila: string; district: string }>();

  const { error } = await supabase.from("areas").delete().eq("id", id);
  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "area_deleted",
    entityType: "area",
    entityId: id,
    orgId: null,
    metadata: {
      areaName: existing?.name,
      upazila: existing?.upazila,
      district: existing?.district,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Organizations CRUD                                                         */
/* -------------------------------------------------------------------------- */

export async function createOrganizationAction(
  input: unknown,
): Promise<AdminActionResult<{ id: string }>> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(organizationSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .insert({ name: validated.data.name, type: validated.data.type })
    .select("id")
    .single<{ id: string }>();

  if (error || !data) {
    return {
      ok: false,
      status: 400,
      error: error?.message ?? "Failed creating organization.",
    };
  }

  await recordActivity({
    actor: auth.session,
    action: "org_created",
    entityType: "organization",
    entityId: data.id,
    orgId: data.id,
    orgName: validated.data.name,
    metadata: {
      targetOrgName: validated.data.name,
      targetOrgType: validated.data.type,
    },
  });

  revalidateAllRoutes();
  return { ok: true, data };
}

export async function updateOrganizationAction(
  id: string,
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid organization ID." };
  }
  const validated = validateInput(organizationSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("organizations")
    .update({ name: validated.data.name, type: validated.data.type })
    .eq("id", id);

  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "org_updated",
    entityType: "organization",
    entityId: id,
    orgId: id,
    orgName: validated.data.name,
    metadata: {
      targetOrgName: validated.data.name,
      targetOrgType: validated.data.type,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function deleteOrganizationAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid organization ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("organizations")
    .select("name, type")
    .eq("id", id)
    .maybeSingle<{ name: string; type: string }>();

  const { error } = await supabase.from("organizations").delete().eq("id", id);
  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "org_deleted",
    entityType: "organization",
    entityId: id,
    orgId: null,
    orgName: existing?.name ?? null,
    metadata: {
      targetOrgName: existing?.name,
      targetOrgType: existing?.type,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Users CRUD (service role admin client)                                     */
/* -------------------------------------------------------------------------- */

export async function createAdminUserAction(
  input: unknown,
): Promise<AdminActionResult<{ id: string }>> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(adminUserCreateSchema, input);
  if (!validated.ok) return validated.res;

  const adminClient = createSupabaseAdminClient();
  const { data: created, error: createError } =
    await adminClient.auth.admin.createUser({
      email: validated.data.email,
      password: validated.data.password,
      email_confirm: true,
      user_metadata: { full_name: validated.data.fullName },
    });

  if (createError || !created.user) {
    return {
      ok: false,
      status: 400,
      error: createError?.message ?? "Failed creating user.",
    };
  }

  const { error: profileError } = await adminClient.from("profiles").upsert(
    {
      id: created.user.id,
      full_name: validated.data.fullName,
      role: validated.data.role,
      org_id: validated.data.role === "admin" ? null : validated.data.orgId,
    },
    { onConflict: "id" },
  );

  if (profileError) {
    await adminClient.auth.admin.deleteUser(created.user.id);
    return { ok: false, status: 400, error: profileError.message };
  }

  const assignedOrgId =
    validated.data.role === "admin" ? null : validated.data.orgId;
  await recordActivity({
    actor: auth.session,
    action: "user_created",
    entityType: "user",
    entityId: created.user.id,
    orgId: assignedOrgId,
    metadata: {
      targetUserName: validated.data.fullName,
      targetUserRole: validated.data.role,
    },
  });

  revalidateAllRoutes();
  return { ok: true, data: { id: created.user.id } };
}

export async function updateUserProfileAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(adminUserUpdateSchema, input);
  if (!validated.ok) return validated.res;

  if (
    validated.data.userId === auth.session.userId &&
    validated.data.role !== "admin"
  ) {
    return {
      ok: false,
      status: 400,
      error: "You cannot demote your currently signed-in Admin account.",
    };
  }

  const adminClient = createSupabaseAdminClient();
  const nextOrgId =
    validated.data.role === "admin" ? null : validated.data.orgId;
  const { error: profileError } = await adminClient
    .from("profiles")
    .update({
      full_name: validated.data.fullName,
      role: validated.data.role,
      org_id: nextOrgId,
    })
    .eq("id", validated.data.userId);

  if (profileError) {
    return { ok: false, status: 400, error: profileError.message };
  }

  const { error: authUpdateError } =
    await adminClient.auth.admin.updateUserById(validated.data.userId, {
      user_metadata: { full_name: validated.data.fullName },
      ...(validated.data.password ? { password: validated.data.password } : {}),
    });

  if (authUpdateError) {
    return { ok: false, status: 400, error: authUpdateError.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "user_updated",
    entityType: "user",
    entityId: validated.data.userId,
    orgId: nextOrgId,
    metadata: {
      targetUserName: validated.data.fullName,
      targetUserRole: validated.data.role,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function deleteAdminUserAction(
  userId: string,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(userId).success) {
    return { ok: false, status: 400, error: "Invalid user ID." };
  }
  if (userId === auth.session.userId) {
    return {
      ok: false,
      status: 400,
      error: "You cannot delete your currently signed-in Admin account.",
    };
  }

  const adminClient = createSupabaseAdminClient();
  const { data: targetProfile } = await adminClient
    .from("profiles")
    .select("full_name, role, org_id, organizations(name)")
    .eq("id", userId)
    .maybeSingle<{
      full_name: string;
      role: UserRole;
      org_id: string | null;
      organizations: { name: string } | { name: string }[] | null;
    }>();

  const { error } = await adminClient.auth.admin.deleteUser(userId);
  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  const targetOrg = targetProfile
    ? unwrapSingle(targetProfile.organizations)
    : null;
  await recordActivity({
    actor: auth.session,
    action: "user_deleted",
    entityType: "user",
    entityId: userId,
    orgId: targetProfile?.org_id ?? null,
    orgName: targetOrg?.name ?? null,
    metadata: {
      targetUserName: targetProfile?.full_name,
      targetUserRole: targetProfile?.role,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Deliveries Admin Edit / Delete                                             */
/* -------------------------------------------------------------------------- */

export async function updateDeliveryAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(adminDeliveryUpdateSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("deliveries")
    .select("area_id, org_id, areas(name, district), organizations(name)")
    .eq("id", validated.data.id)
    .maybeSingle<{
      area_id: string;
      org_id: string;
      areas:
        | { name: string; district: string }
        | { name: string; district: string }[]
        | null;
      organizations: { name: string } | { name: string }[] | null;
    }>();

  const { error } = await supabase
    .from("deliveries")
    .update({
      ...(validated.data.areaId ? { area_id: validated.data.areaId } : {}),
      ...(validated.data.orgId ? { org_id: validated.data.orgId } : {}),
      item_category: validated.data.itemCategory,
      quantity: validated.data.quantity,
      households_reached: validated.data.householdsReached,
      delivery_date: validated.data.deliveryDate,
      status: validated.data.status,
    })
    .eq("id", validated.data.id);

  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  const effectiveAreaId = validated.data.areaId ?? existing?.area_id;
  const effectiveOrgId = validated.data.orgId ?? existing?.org_id ?? null;
  let areaInfo = existing ? unwrapSingle(existing.areas) : null;
  if (validated.data.areaId && validated.data.areaId !== existing?.area_id) {
    const { data: nextArea } = await supabase
      .from("areas")
      .select("name, district")
      .eq("id", validated.data.areaId)
      .maybeSingle<{ name: string; district: string }>();
    areaInfo = nextArea ?? areaInfo;
  } else if (!areaInfo && effectiveAreaId) {
    const { data: nextArea } = await supabase
      .from("areas")
      .select("name, district")
      .eq("id", effectiveAreaId)
      .maybeSingle<{ name: string; district: string }>();
    areaInfo = nextArea ?? null;
  }

  await recordActivity({
    actor: auth.session,
    action: "delivery_updated",
    entityType: "delivery",
    entityId: validated.data.id,
    orgId: effectiveOrgId,
    metadata: {
      areaName: areaInfo?.name,
      district: areaInfo?.district,
      itemCategory: validated.data.itemCategory,
      quantity: validated.data.quantity,
      householdsReached: validated.data.householdsReached,
      status: validated.data.status,
      deliveryDate: validated.data.deliveryDate,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function deleteDeliveryAdminAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid delivery ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("deliveries")
    .select(
      "org_id, item_category, quantity, households_reached, areas(name, district), organizations(name)",
    )
    .eq("id", id)
    .maybeSingle<{
      org_id: string;
      item_category: ItemCategory;
      quantity: number;
      households_reached: number;
      areas:
        | { name: string; district: string }
        | { name: string; district: string }[]
        | null;
      organizations: { name: string } | { name: string }[] | null;
    }>();

  const { error } = await supabase.from("deliveries").delete().eq("id", id);
  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  const area = existing ? unwrapSingle(existing.areas) : null;
  const org = existing ? unwrapSingle(existing.organizations) : null;
  await recordActivity({
    actor: auth.session,
    action: "delivery_deleted",
    entityType: "delivery",
    entityId: id,
    orgId: existing?.org_id ?? null,
    orgName: org?.name ?? null,
    metadata: {
      areaName: area?.name,
      district: area?.district,
      itemCategory: existing?.item_category,
      quantity: existing?.quantity,
      householdsReached: existing?.households_reached,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Exchange Moderation & App Settings                                         */
/* -------------------------------------------------------------------------- */

export async function updateExchangePostAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(adminExchangeUpdateSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("exchange_posts")
    .update({
      type: validated.data.type,
      org_id: validated.data.orgId,
      area_id: validated.data.areaId ?? null,
      item_category: validated.data.itemCategory,
      quantity: validated.data.quantity,
      status: validated.data.status,
      claimed_by_org_id:
        validated.data.status === "open"
          ? null
          : (validated.data.claimedByOrgId ?? null),
    })
    .eq("id", validated.data.id);

  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  let areaInfo: { name: string; district: string } | null = null;
  if (validated.data.areaId) {
    const { data: areaRow } = await supabase
      .from("areas")
      .select("name, district")
      .eq("id", validated.data.areaId)
      .maybeSingle<{ name: string; district: string }>();
    areaInfo = areaRow ?? null;
  }

  await recordActivity({
    actor: auth.session,
    action: "exchange_updated",
    entityType: "exchange_post",
    entityId: validated.data.id,
    orgId: validated.data.orgId,
    metadata: {
      postType: validated.data.type,
      itemCategory: validated.data.itemCategory,
      quantity: validated.data.quantity,
      status: validated.data.status,
      areaName: areaInfo?.name,
      district: areaInfo?.district,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function deleteExchangePostAdminAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: "Invalid exchange post ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("exchange_posts")
    .select(
      "type, org_id, item_category, quantity, areas(name, district), org:organizations!exchange_posts_org_id_fkey(name)",
    )
    .eq("id", id)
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

  const { error } = await supabase.from("exchange_posts").delete().eq("id", id);
  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  const area = existing ? unwrapSingle(existing.areas) : null;
  const org = existing ? unwrapSingle(existing.org) : null;
  await recordActivity({
    actor: auth.session,
    action: "exchange_deleted",
    entityType: "exchange_post",
    entityId: id,
    orgId: existing?.org_id ?? null,
    orgName: org?.name ?? null,
    metadata: {
      postType: existing?.type,
      itemCategory: existing?.item_category,
      quantity: existing?.quantity,
      areaName: area?.name,
      district: area?.district,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}

export async function updateAppSettingsAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireSessionRole(["admin"]);
  if (!auth.ok) return { ok: false, status: auth.status, error: auth.error };

  const validated = validateInput(appSettingsSchema, input);
  if (!validated.ok) return validated.res;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("app_settings")
    .update({
      coverage_window_days: validated.data.coverageWindowDays,
      covered_threshold_pct: validated.data.coveredThresholdPct,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) {
    return { ok: false, status: 400, error: error.message };
  }

  await recordActivity({
    actor: auth.session,
    action: "settings_updated",
    entityType: "settings",
    entityId: null,
    orgId: null,
    metadata: {
      coverageWindowDays: validated.data.coverageWindowDays,
      coveredThresholdPct: validated.data.coveredThresholdPct,
    },
  });

  revalidateAllRoutes();
  return { ok: true };
}
