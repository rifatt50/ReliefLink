import "server-only";
import type { SessionContext, UserRole } from "@/lib/domain/types";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ProfileQueryRow = {
  full_name: string;
  role: UserRole;
  org_id: string | null;
  organizations: { name: string } | { name: string }[] | null;
};

/** Reads the authenticated user and profile/organization context on the server. */
export async function getSessionContext(): Promise<SessionContext | null> {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, role, org_id, organizations(name)")
      .eq("id", user.id)
      .maybeSingle<ProfileQueryRow>();

    if (profileError || !profile) {
      return null;
    }

    const orgRelation = Array.isArray(profile.organizations)
      ? profile.organizations[0]
      : profile.organizations;

    return {
      userId: user.id,
      email: user.email ?? "",
      fullName: profile.full_name,
      role: profile.role,
      orgId: profile.org_id,
      orgName: orgRelation?.name ?? null,
    };
  } catch {
    return null;
  }
}

export type AuthCheckResult =
  | { ok: true; session: SessionContext }
  | { ok: false; status: 401 | 403; error: string };

/** Enforces authentication and role membership for server actions and API handlers. */
export async function requireSessionRole(
  allowedRoles: readonly UserRole[],
): Promise<AuthCheckResult> {
  if (!hasPublicSupabaseEnv()) {
    return {
      ok: false,
      status: 401,
      error: "Supabase is not configured in environment variables.",
    };
  }

  const session = await getSessionContext();
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Please sign in.",
    };
  }

  if (!allowedRoles.includes(session.role)) {
    return {
      ok: false,
      status: 403,
      error: "You do not have permission to perform this action.",
    };
  }

  return { ok: true, session };
}
