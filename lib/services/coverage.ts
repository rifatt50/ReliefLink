import "server-only";
import { summarizeCoverageStats } from "@/lib/domain/coverage";
import type {
  AreaCoverageDetail,
  DeliveryStatus,
  PublicDashboardStats,
} from "@/lib/domain/types";
import {
  getAppSettings,
  getAreasWithCoverage,
} from "@/lib/services/deliveries";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface WindowDeliveryOrgRow {
  area_id: string;
  status: DeliveryStatus;
  organizations: { name: string } | { name: string }[] | null;
}

export interface PartnerOrganizationSummary {
  id: string;
  name: string;
  type: string;
}

export interface PublicCoverageData {
  areas: AreaCoverageDetail[];
  organizations: PartnerOrganizationSummary[];
  stats: PublicDashboardStats;
}

/** Loads public area coverage, partner organizations, and dashboard KPIs. */
export async function getPublicCoverageData(): Promise<PublicCoverageData> {
  const supabase = await createSupabaseServerClient();
  const [areas, settings] = await Promise.all([
    getAreasWithCoverage(),
    getAppSettings(),
  ]);

  const windowStart = new Date();
  windowStart.setUTCDate(
    windowStart.getUTCDate() - Math.max(0, settings.windowDays - 1),
  );
  const windowStartIso = windowStart.toISOString().slice(0, 10);

  const [orgsRes, deliveriesRes] = await Promise.all([
    supabase
      .from("organizations")
      .select("id, name, type")
      .order("name", { ascending: true }),
    supabase
      .from("deliveries")
      .select("area_id, status, organizations(name)")
      .gte("delivery_date", windowStartIso),
  ]);

  if (orgsRes.error) {
    throw new Error(`Failed loading organizations: ${orgsRes.error.message}`);
  }
  if (deliveriesRes.error) {
    throw new Error(
      `Failed loading delivery contributors: ${deliveriesRes.error.message}`,
    );
  }

  const organizations = (orgsRes.data ?? []) as PartnerOrganizationSummary[];
  const deliveredByArea = new Map<string, Set<string>>();
  const plannedByArea = new Map<string, Set<string>>();

  for (const row of (deliveriesRes.data ?? []) as WindowDeliveryOrgRow[]) {
    const orgName = unwrapSingle(row.organizations)?.name;
    if (!orgName) continue;

    const targetMap =
      row.status === "delivered" ? deliveredByArea : plannedByArea;
    const set = targetMap.get(row.area_id) ?? new Set<string>();
    set.add(orgName);
    targetMap.set(row.area_id, set);
  }

  const detailedAreas: AreaCoverageDetail[] = areas.map((area) => ({
    ...area,
    deliveredOrgs: Array.from(deliveredByArea.get(area.areaId) ?? []).sort(),
    plannedOrgs: Array.from(plannedByArea.get(area.areaId) ?? []).sort(),
  }));

  const stats = summarizeCoverageStats(
    detailedAreas,
    organizations.length,
    settings.windowDays,
    settings.thresholdPct,
  );

  return { areas: detailedAreas, organizations, stats };
}
