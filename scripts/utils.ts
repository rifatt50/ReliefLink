import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { DEMO_ACCOUNTS } from "../lib/demo-seed";

/** Loads .env.local or .env into process.env when executing standalone CLI scripts. */
export function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;

    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

export function createScriptAdminClient() {
  loadLocalEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env.local before running seed scripts.",
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/** Idempotently creates or updates all 4 synthetic demo accounts and their profile rows. */
export async function ensureDemoUsers(
  supabase: ReturnType<typeof createScriptAdminClient>,
) {
  const { data: userList, error: listError } =
    await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });

  if (listError) {
    throw new Error(`Failed to list auth users: ${listError.message}`);
  }

  const byEmail = new Map(
    userList.users.map((user) => [user.email?.toLowerCase() ?? "", user]),
  );

  for (const account of DEMO_ACCOUNTS) {
    const existing = byEmail.get(account.email.toLowerCase());
    let userId: string;

    if (existing) {
      const { data: updated, error: updateError } =
        await supabase.auth.admin.updateUserById(existing.id, {
          password: account.password,
          email_confirm: true,
          user_metadata: { full_name: account.fullName },
        });
      if (updateError || !updated.user) {
        throw new Error(
          `Failed updating demo user ${account.email}: ${updateError?.message}`,
        );
      }
      userId = updated.user.id;
    } else {
      const { data: created, error: createError } =
        await supabase.auth.admin.createUser({
          email: account.email,
          password: account.password,
          email_confirm: true,
          user_metadata: { full_name: account.fullName },
        });
      if (createError || !created.user) {
        throw new Error(
          `Failed creating demo user ${account.email}: ${createError?.message}`,
        );
      }
      userId = created.user.id;
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        full_name: account.fullName,
        role: account.role,
        org_id: account.orgId,
      },
      { onConflict: "id" },
    );

    if (profileError) {
      throw new Error(
        `Failed upserting profile for ${account.email}: ${profileError.message}`,
      );
    }

    console.log(`Synced demo user: ${account.email} (${account.role})`);
  }
}
