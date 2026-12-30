import { OrganizationsManager } from "@/components/admin/OrganizationsManager";
import { getAdminOrganizations } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export default async function AdminOrganizationsPage() {
  const organizations = await getAdminOrganizations();
  return <OrganizationsManager organizations={organizations} />;
}
