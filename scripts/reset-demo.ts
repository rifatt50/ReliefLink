import {
  buildSeedDeliveries,
  SEED_AREAS,
  SEED_EXCHANGE_POSTS,
  SEED_ORGANIZATIONS,
} from "../lib/demo-seed";
import { createScriptAdminClient, ensureDemoUsers } from "./utils";

async function main() {
  const supabase = createScriptAdminClient();

  // Clear mutable tables in FK-safe order
  const { error: delErr } = await supabase
    .from("deliveries")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (delErr) throw new Error(`Failed clearing deliveries: ${delErr.message}`);

  const { error: postErr } = await supabase
    .from("exchange_posts")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
  if (postErr) throw new Error(`Failed clearing exchange_posts: ${postErr.message}`);

  const { error: settingsErr } = await supabase.from("app_settings").upsert(
    { id: 1, coverage_window_days: 7, covered_threshold_pct: 70 },
    { onConflict: "id" },
  );
  if (settingsErr) throw new Error(`Failed restoring app_settings: ${settingsErr.message}`);

  const { error: orgErr } = await supabase
    .from("organizations")
    .upsert(SEED_ORGANIZATIONS, { onConflict: "id" });
  if (orgErr) throw new Error(`Failed restoring organizations: ${orgErr.message}`);

  const { error: areaErr } = await supabase
    .from("areas")
    .upsert(SEED_AREAS, { onConflict: "id" });
  if (areaErr) throw new Error(`Failed restoring areas: ${areaErr.message}`);

  await ensureDemoUsers(supabase);

  const seedDeliveries = buildSeedDeliveries();
  const { error: insertDelErr } = await supabase
    .from("deliveries")
    .insert([...seedDeliveries]);
  if (insertDelErr) throw new Error(`Failed inserting deliveries: ${insertDelErr.message}`);

  const { error: insertPostErr } = await supabase
    .from("exchange_posts")
    .insert([...SEED_EXCHANGE_POSTS]);
  if (insertPostErr) throw new Error(`Failed inserting exchange_posts: ${insertPostErr.message}`);

  console.log("ReliefLink demo data reset to initial synthetic seed state.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
