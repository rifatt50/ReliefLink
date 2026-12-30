import "server-only";
import type {
  AdminUserRecord,
  AppSettingsRecord,
  AreaRecord,
  DeliveryListItem,
  ExchangePostItem,
  OrganizationRecord,
  UserRole,
} from "@/lib/domain/types";
import { getAppSettings } from "@/lib/services/deliveries";
import { getExchangePosts } from "@/lib/services/exchange";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { unwrapSingle } from "@/lib/supabase/helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface AreaRow {
  id: string;
  name: string;
  upazila: string;
  district: string;
  lat: number;
  lng: number;
  affected_households: number;
  created_at: string;
}

interface OrganizationRow {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

interface ProfileRow {
  id: string;
  full_name: string;
  role: UserRole;
  org_id: string | null;
  created_at: string;
  organizations: { name: string } | { name: string }[] | null;
}

interface DeliveryAdminRow {
  id: string;
  area_id: string;
  org_id: string;
  item_category: DeliveryListItem["itemCategory"];
  quantity: number;
  households_reached: number;
  delivery_date: string;
  status: DeliveryListItem["status"];
  created_at: string;
  areas:
    | { name: string; district: string }
    | { name: string; district: string }[]
    | null;
  organizations: { name: string } | { name: string }[] | null;
}

/** Fetches all relief areas for Admin CRUD. */
export async function getAdminAreas(): Promise<AreaRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("areas")
    .select(
      "id, name, upazila, district, lat, lng, affected_households, created_at",
    )
    .order("district", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed loading areas: ${error.message}`);
  }

  return ((data ?? []) as AreaRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    upazila: row.upazila,
    district: row.district,
    lat: row.lat,
    lng: row.lng,
    affectedHouseholds: row.affected_households,
    createdAt: row.created_at,
  }));
}

/** Fetches all organizations for Admin CRUD. */
export async function getAdminOrganizations(): Promise<OrganizationRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("id, name, type, created_at")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed loading organizations: ${error.message}`);
  }

  return ((data ?? []) as OrganizationRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    createdAt: row.created_at,
  }));
}

/** Fetches user profiles joined with Supabase Auth emails (server-only). */
export async function getAdminUsers(): Promise<AdminUserRecord[]> {
  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  const [profilesRes, usersRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, org_id, created_at, organizations(name)")
      .order("created_at", { ascending: true }),
    adminClient.auth.admin.listUsers({ page: 1, perPage: 200 }),
  ]);

  if (profilesRes.error) {
    throw new Error(`Failed loading profiles: ${profilesRes.error.message}`);
  }
  if (usersRes.error) {
    throw new Error(`Failed loading auth users: ${usersRes.error.message}`);
  }

  const emailById = new Map(
    usersRes.data.users.map((u) => [u.id, u.email ?? ""]),
  );

  return ((profilesRes.data ?? []) as ProfileRow[]).map((row) => ({
    id: row.id,
    email: emailById.get(row.id) ?? "Unknown email",
    fullName: row.full_name,
    role: row.role,
    orgId: row.org_id,
    orgName: unwrapSingle(row.organizations)?.name ?? null,
    createdAt: row.created_at,
  }));
}

/** Fetches recent deliveries across all organizations for Admin moderation. */
export async function getAdminDeliveries(): Promise<DeliveryListItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("deliveries")
    .select(
      "id, area_id, org_id, item_category, quantity, households_reached, delivery_date, status, created_at, areas(name, district), organizations(name)",
    )
    .order("delivery_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed loading deliveries: ${error.message}`);
  }

  return ((data ?? []) as DeliveryAdminRow[]).map((row) => {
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

/** Fetches exchange posts and app_settings for Admin management. */
export async function getAdminExchangeAndSettings(): Promise<{
  posts: ExchangePostItem[];
  settings: AppSettingsRecord;
}> {
  const [posts, settings] = await Promise.all([
    getExchangePosts(),
    getAppSettings(),
  ]);

  return {
    posts,
    settings: {
      coverageWindowDays: settings.windowDays,
      coveredThresholdPct: settings.thresholdPct,
    },
  };
}
