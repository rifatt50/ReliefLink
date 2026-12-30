import { UsersManager } from "@/components/admin/UsersManager";
import { getSessionContext } from "@/lib/auth/session";
import { getAdminOrganizations, getAdminUsers } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [users, organizations, session] = await Promise.all([
    getAdminUsers(),
    getAdminOrganizations(),
    getSessionContext(),
  ]);

  return (
    <UsersManager
      currentUserId={session?.userId ?? ""}
      organizations={organizations}
      users={users}
    />
  );
}
