import { DeliveriesManager } from "@/components/admin/DeliveriesManager";
import {
  getAdminAreas,
  getAdminDeliveries,
  getAdminOrganizations,
} from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export default async function AdminDeliveriesPage() {
  const [deliveries, areas, organizations] = await Promise.all([
    getAdminDeliveries(),
    getAdminAreas(),
    getAdminOrganizations(),
  ]);

  return (
    <DeliveriesManager
      areas={areas}
      deliveries={deliveries}
      organizations={organizations}
    />
  );
}
