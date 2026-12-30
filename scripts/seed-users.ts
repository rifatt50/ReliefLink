import { createScriptAdminClient, ensureDemoUsers } from "./utils";

async function main() {
  const supabase = createScriptAdminClient();
  await ensureDemoUsers(supabase);
  console.log("Demo accounts seeded and email-confirmed.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
