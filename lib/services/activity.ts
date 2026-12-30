import "server-only";
import type {
  ActivityAction,
  ActivityEntityType,
  ActivityLogItem,
  ActivityMetadata,
} from "@/lib/domain/activity";
import type { SessionContext, UserRole } from "@/lib/domain/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface RecordActivityInput {
  actor: SessionContext;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId?: string | null;
  orgId?: string | null;
  orgName?: string | null;
  metadata?: ActivityMetadata;
}

interface ActivityLogRow {
  id: string;
  actor_id: string | null;
  actor_name: string;
  actor_email: string | null;
  actor_role: UserRole;
  org_id: string | null;
  org_name: string | null;
  action: ActivityAction;
  entity_type: ActivityEntityType;
  entity_id: string | null;
  metadata: ActivityMetadata | null;
  created_at: string;
}

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  if (error.code === "42P01" || error.code === "PGRST205") {
    return true;
  }
  const msg = error.message ?? "";
  return (
    msg.includes("activity_logs") &&
    (msg.includes("does not exist") || msg.includes("Could not find"))
  );
}

/**
 * Appends an immutable audit entry via service_role.
 * Never throws so relief operations remain resilient even before migration SQL is applied.
 */
export async function recordActivity(input: RecordActivityInput): Promise<void> {
  try {
    const adminClient = createSupabaseAdminClient();
    const resolvedOrgId =
      input.orgId !== undefined ? input.orgId : input.actor.orgId;

    let resolvedOrgName = input.orgName ?? null;
    if (!resolvedOrgName && resolvedOrgId) {
      if (resolvedOrgId === input.actor.orgId && input.actor.orgName) {
        resolvedOrgName = input.actor.orgName;
      } else {
        const { data: orgRow } = await adminClient
          .from("organizations")
          .select("name")
          .eq("id", resolvedOrgId)
          .maybeSingle<{ name: string }>();
        resolvedOrgName = orgRow?.name ?? null;
      }
    }

    const { error } = await adminClient.from("activity_logs").insert({
      actor_id: input.actor.userId,
      actor_name: input.actor.fullName,
      actor_email: input.actor.email || null,
      actor_role: input.actor.role,
      org_id: resolvedOrgId,
      org_name: resolvedOrgName,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      metadata: input.metadata ?? {},
    });

    if (error && !isMissingTableError(error)) {
      console.error("[activity] failed recording audit event:", error.message);
    }
  } catch (err) {
    console.error(
      "[activity] unexpected error recording audit event:",
      err instanceof Error ? err.message : err,
    );
  }
}

/**
 * Reads audit logs scoped by Supabase RLS:
 * - Admin sees all organizations + platform governance entries
 * - Coordinator / Volunteer sees only their assigned organization's entries
 */
export async function getActivityLogsForSession(
  session: SessionContext,
  limit = 150,
): Promise<{ logs: ActivityLogItem[]; tableMissing: boolean }> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("activity_logs")
    .select(
      "id, actor_id, actor_name, actor_email, actor_role, org_id, org_name, action, entity_type, entity_id, metadata, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (session.role !== "admin") {
    if (!session.orgId) {
      return { logs: [], tableMissing: false };
    }
    query = query.eq("org_id", session.orgId);
  }

  const { data, error } = await query;
  if (error) {
    if (isMissingTableError(error)) {
      return { logs: [], tableMissing: true };
    }
    throw new Error(`Failed loading activity logs: ${error.message}`);
  }

  const logs: ActivityLogItem[] = ((data ?? []) as ActivityLogRow[]).map(
    (row) => ({
      id: row.id,
      actorId: row.actor_id,
      actorName: row.actor_name,
      actorEmail: row.actor_email,
      actorRole: row.actor_role,
      orgId: row.org_id,
      orgName: row.org_name,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      metadata: row.metadata ?? {},
      createdAt: row.created_at,
    }),
  );

  return { logs, tableMissing: false };
}
