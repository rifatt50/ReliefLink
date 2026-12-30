import { AreasManager } from "@/components/admin/AreasManager";
import { getAdminAreas } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export default async function AdminAreasPage() {
  const areas = await getAdminAreas();
  return <AreasManager areas={areas} />;
}
