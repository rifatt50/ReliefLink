import NextLink from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@heroui/styles";
import { Map as MapIcon, Truck } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { getServerI18n } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.admin.layoutTitle} />
        <ErrorState
          title={t.admin.supabaseMissingTitle}
          description={t.admin.supabaseMissingDesc}
        />
      </div>
    );
  }

  const session = await getSessionContext();
  if (!session) {
    redirect("/login?next=/admin");
  }
  if (session.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          <>
            <NextLink
              href="/map"
              className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex items-center gap-1.5`}
            >
              <MapIcon aria-hidden="true" className="size-3.5" />
              <span>{t.admin.publicMapBtn}</span>
            </NextLink>
            <NextLink
              href="/deliveries"
              className={`${buttonVariants({ variant: "primary", size: "sm" })} inline-flex items-center gap-1.5`}
            >
              <Truck aria-hidden="true" className="size-3.5" />
              <span>{t.admin.logDeliveryBtn}</span>
            </NextLink>
          </>
        }
        title={t.admin.layoutTitle}
        description={t.admin.layoutSubtitle}
      />
      <AdminNav />
      {children}
    </div>
  );
}
