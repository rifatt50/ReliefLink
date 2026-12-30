import { ExchangeManager } from "@/components/admin/ExchangeManager";
import {
  getAdminAreas,
  getAdminExchangeAndSettings,
  getAdminOrganizations,
} from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export default async function AdminExchangePage() {
  const [{ posts, settings }, areas, organizations] = await Promise.all([
    getAdminExchangeAndSettings(),
    getAdminAreas(),
    getAdminOrganizations(),
  ]);

  return (
    <ExchangeManager
      areas={areas}
      organizations={organizations}
      posts={posts}
      settings={settings}
    />
  );
}
