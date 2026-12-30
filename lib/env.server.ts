import "server-only";

/** Checks whether the server-only Supabase service role key is configured. */
export function hasServiceRoleKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/** Returns the server-only Supabase service role key, throwing if missing. */
export function getServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!key) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY in server environment variables.",
    );
  }

  return key;
}
