import "server-only";
import { detectDeliveryConflicts } from "@/lib/domain/conflicts";
import {
  calculateCoveragePercent,
  computeCoverageStatus,
  DEFAULT_COVERAGE_WINDOW_DAYS,
  DEFAULT_COVERED_THRESHOLD_PCT,
} from "@/lib/domain/coverage";
import type {
  AreaCoverageSummary,
  ConflictCheckResult,
  ConflictEntry,
  DeliveryListItem,
  DeliveryStatus,
  ItemCategory,
  SessionContext,
} from "@/lib/domain/types";
import { recordActivity } from "@/lib/services/activity";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createDeliverySchema,
  markDeliveredSchema,
} from "@/lib/validation/delivery";

interface AreaCoverageRow {
  area_id: string;
  name: string;
  upazila: string;
  district: string;
  lat: number;
  lng: number;
  affected_households: number;
  households_reached: number;
  delivered_count: number;
  planned_count: number;
}

interface AppSettingsRow {
  coverage_window_days: number;
  covered_threshold_pct: number;
}

interface PlannedDeliveryRow {
  id: string;
  org_id: string;
  item_category: ItemCategory;
  quantity: number;
  households_reached: number;
  delivery_date: string;
  organizations: { name: string } | { name: string }[] | null;
}

interface DeliveryQueryRow {
  id: string;
  area_id: string;
  org_id: string;
  item_category: ItemCategory;
  quantity: number;
  households_reached: number;
  delivery_date: string;
  status: DeliveryStatus;
  created_at: string;
  areas:
    | { name: string; district: string }
    | { name: string; district: string }[]
    | null;
  organizations: { name: string } | { name: string }[] | null;
}

export async function getAppSettings() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("app_settings")
    .select("coverage_window_days, covered_threshold_pct")
    .eq("id", 1)
    .maybeSingle<AppSettingsRow>();

  return {
    windowDays: data?.coverage_window_days ?? DEFAULT_COVERAGE_WINDOW_DAYS,
    thresholdPct: data?.covered_threshold_pct ?? DEFAULT_COVERED_THRESHOLD_PCT,
  };
}

function toAreaSummary(
  row: AreaCoverageRow,
  thresholdPct: number,
): AreaCoverageSummary {
  return {
    areaId: row.area_id,
    name: row.name,
    upazila: row.upazila,
    district: row.district,
    lat: row.lat,
    lng: row.lng,
    affectedHouseholds: row.affected_households,
    householdsReached: row.households_reached,
    deliveredCount: row.delivered_count,
    plannedCount: row.planned_count,
    coveragePct: calculateCoveragePercent(
      row.households_reached,
      row.affected_households,
    ),
    status: computeCoverageStatus(
      row.households_reached,
      row.affected_households,
      thresholdPct,
    ),
  };
}

/** Fetches all areas with live coverage calculations from area_coverage + app_settings. */
export async function getAreasWithCoverage(): Promise<AreaCoverageSummary[]> {
  const supabase = await createSupabaseServerClient();
  const settings = await getAppSettings();

  const { data, error } = await supabase
    .from("area_coverage")
    .select(
      "area_id, name, upazila, district, lat, lng, affected_households, households_reached, delivered_count, planned_count",
    )
    .order("district", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed loading area coverage: ${error.message}`);
  }

  return ((data ?? []) as AreaCoverageRow[]).map((row) =>
    toAreaSummary(row, settings.thresholdPct),
  );
}

/** Fetches organization options (used when an Admin creates a delivery on behalf of an org). */
export async function getOrganizationsList(): Promise<
  Array<{ id: string; name: string }>
> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed loading organizations: ${error.message}`);
  }

  return (data ?? []) as Array<{ id: string; name: string }>;
}

/** Fetches deliveries for the caller's organization (or all recent deliveries for Admin). */
export async function getDeliveriesForSession(
  session: SessionContext,
): Promise<DeliveryListItem[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("deliveries")
    .select(
      "id, area_id, org_id, item_category, quantity, households_reached, delivery_date, status, created_at, areas(name, district), organizations(name)",
    )
    .order("delivery_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);

  if (session.role !== "admin" && session.orgId) {
    query = query.eq("org_id", session.orgId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed loading deliveries: ${error.message}`);
  }

  return ((data ?? []) as DeliveryQueryRow[]).map((row) => {
    const area = unwrapSingle(row.areas);
    const org = unwrapSingle(row.organizations);
    return {
      id: row.id,
      areaId: row.area_id,
      areaName: area?.name ?? "Unknown area",
      district: area?.district ?? "",
      orgId: row.org_id,
      orgName: org?.name ?? "Unknown organization",
      itemCategory: row.item_category,
      quantity: row.quantity,
      householdsReached: row.households_reached,
      deliveryDate: row.delivery_date,
      status: row.status,
      createdAt: row.created_at,
    };
  });
}

/** Checks whether planning a delivery to areaId overlaps covered or other-org planned aid. */
export async function checkDeliveryConflictsForArea(
  areaId: string,
  session: SessionContext,
): Promise<
  | { ok: true; data: ConflictCheckResult }
  | { ok: false; status: 400 | 404 | 500; error: string }
> {
  const supabase = await createSupabaseServerClient();
  const settings = await getAppSettings();

  const { data: areaRow, error: areaError } = await supabase
    .from("area_coverage")
    .select(
      "area_id, name, upazila, district, lat, lng, affected_households, households_reached, delivered_count, planned_count",
    )
    .eq("area_id", areaId)
    .maybeSingle<AreaCoverageRow>();

  if (areaError) {
    return { ok: false, status: 500, error: areaError.message };
  }
  if (!areaRow) {
    return { ok: false, status: 404, error: "Selected area was not found." };
  }

  const windowStart = new Date();
  windowStart.setUTCDate(
    windowStart.getUTCDate() - Math.max(0, settings.windowDays - 1),
  );
  const windowStartIso = windowStart.toISOString().slice(0, 10);

  const { data: plannedRows, error: plannedError } = await supabase
    .from("deliveries")
    .select(
      "id, org_id, item_category, quantity, households_reached, delivery_date, organizations(name)",
    )
    .eq("area_id", areaId)
    .eq("status", "planned")
    .gte("delivery_date", windowStartIso)
    .order("delivery_date", { ascending: true });

  if (plannedError) {
    return { ok: false, status: 500, error: plannedError.message };
  }

  const summary = toAreaSummary(areaRow, settings.thresholdPct);
  const plannedEntries: ConflictEntry[] = (
    (plannedRows ?? []) as PlannedDeliveryRow[]
  ).map((row) => ({
    id: row.id,
    orgId: row.org_id,
    orgName: unwrapSingle(row.organizations)?.name ?? "Partner organization",
    itemCategory: row.item_category,
    quantity: row.quantity,
    householdsReached: row.households_reached,
    deliveryDate: row.delivery_date,
  }));

  return {
    ok: true,
    data: detectDeliveryConflicts({
      areaId: summary.areaId,
      areaName: summary.name,
      areaStatus: summary.status,
      coveragePct: summary.coveragePct,
      callerOrgId: session.orgId,
      plannedDeliveries: plannedEntries,
    }),
  };
}

/** Validates input, inserts delivery to Supabase (RLS enforced), and returns updated area status. */
export async function saveDelivery(
  rawInput: unknown,
  session: SessionContext,
): Promise<
  | {
      ok: true;
      data: {
        deliveryId: string;
        area: AreaCoverageSummary | null;
      };
    }
  | {
      ok: false;
      status: 400 | 403 | 500;
      error: string;
      fieldErrors?: Record<string, string[]>;
    }
> {
  const parsed = createDeliverySchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? "Invalid delivery input.",
      fieldErrors,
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
      error: "Select an organization for this delivery.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: inserted, error: insertError } = await supabase
    .from("deliveries")
    .insert({
      area_id: parsed.data.areaId,
      org_id: targetOrgId,
      created_by: session.userId,
      item_category: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      households_reached: parsed.data.householdsReached,
      delivery_date: parsed.data.deliveryDate,
      status: parsed.data.status,
    })
    .select("id")
    .single<{ id: string }>();

  if (insertError || !inserted) {
    return {
      ok: false,
      status: insertError?.code === "42501" ? 403 : 500,
      error: insertError?.message ?? "Could not save delivery.",
    };
  }

  const settings = await getAppSettings();
  const { data: areaRow } = await supabase
    .from("area_coverage")
    .select(
      "area_id, name, upazila, district, lat, lng, affected_households, households_reached, delivered_count, planned_count",
    )
    .eq("area_id", parsed.data.areaId)
    .maybeSingle<AreaCoverageRow>();

  await recordActivity({
    actor: session,
    action: "delivery_created",
    entityType: "delivery",
    entityId: inserted.id,
    orgId: targetOrgId,
    metadata: {
      areaName: areaRow?.name,
      upazila: areaRow?.upazila,
      district: areaRow?.district,
      itemCategory: parsed.data.itemCategory,
      quantity: parsed.data.quantity,
      householdsReached: parsed.data.householdsReached,
      status: parsed.data.status,
      deliveryDate: parsed.data.deliveryDate,
    },
  });

  return {
    ok: true,
    data: {
      deliveryId: inserted.id,
      area: areaRow ? toAreaSummary(areaRow, settings.thresholdPct) : null,
    },
  };
}

/** Marks an own-organization planned delivery as delivered via the narrow mark_delivered RPC. */
export async function markDeliveryAsDelivered(
  deliveryId: string,
  session: SessionContext,
): Promise<
  | { ok: true; data: { id: string; status: DeliveryStatus } }
  | { ok: false; status: 400 | 403 | 404 | 500; error: string }
> {
  const parsed = markDeliveredSchema.safeParse({ deliveryId });
  if (!parsed.success) {
    return { ok: false, status: 400, error: "Invalid delivery ID." };
  }

  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("deliveries")
    .select(
      "org_id, item_category, quantity, households_reached, areas(name, district), organizations(name)",
    )
    .eq("id", parsed.data.deliveryId)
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

  const { data, error } = await supabase
    .rpc("mark_delivered", { p_delivery_id: parsed.data.deliveryId })
    .single<{ id: string; status: DeliveryStatus }>();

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
      error: error?.message ?? "Could not update delivery status.",
    };
  }

  const area = existing ? unwrapSingle(existing.areas) : null;
  const org = existing ? unwrapSingle(existing.organizations) : null;
  await recordActivity({
    actor: session,
    action: "delivery_marked_delivered",
    entityType: "delivery",
    entityId: data.id,
    orgId: existing?.org_id ?? session.orgId,
    orgName: org?.name ?? null,
    metadata: {
      areaName: area?.name,
      district: area?.district,
      itemCategory: existing?.item_category,
      quantity: existing?.quantity,
      householdsReached: existing?.households_reached,
      status: data.status,
    },
  });

  return { ok: true, data };
}
