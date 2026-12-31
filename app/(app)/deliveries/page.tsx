import NextLink from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@heroui/styles";
import { Building2 } from "lucide-react";
import { DeliveriesTable } from "@/components/deliveries/DeliveriesTable";
import { DeliveryForm } from "@/components/deliveries/DeliveryForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getAreasWithCoverage,
  getDeliveriesForSession,
  getOrganizationsList,
} from "@/lib/services/deliveries";

export const dynamic = "force-dynamic";

interface DeliveriesPageProps {
  searchParams: Promise<{ area?: string }>;
}

export default async function DeliveriesPage({
  searchParams,
}: DeliveriesPageProps) {
  const { t } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.deliveries.pageTitle} />
        <ErrorState
          title={t.deliveries.supabaseMissingTitle}
          description={t.deliveries.supabaseMissingDesc}
          action={
            <NextLink
              href="/login"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              {t.deliveries.goToSignInBtn}
            </NextLink>
          }
        />
      </div>
    );
  }

  const [session, resolvedSearchParams] = await Promise.all([
    getSessionContext(),
    searchParams,
  ]);
  if (!session) {
    redirect("/login?next=/deliveries");
  }

  let areas: Awaited<ReturnType<typeof getAreasWithCoverage>> = [];
  let deliveries: Awaited<ReturnType<typeof getDeliveriesForSession>> = [];
  let organizations: Awaited<ReturnType<typeof getOrganizationsList>> = [];
  let loadError: string | null = null;

  try {
    [areas, deliveries, organizations] = await Promise.all([
      getAreasWithCoverage(),
      getDeliveriesForSession(session),
      session.role === "admin" ? getOrganizationsList() : Promise.resolve([]),
    ]);
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.deliveries.errorFallbackDesc;
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.deliveries.pageTitle} />
        <ErrorState
          title={t.deliveries.errorTitle}
          description={loadError}
        />
      </div>
    );
  }

  const requestedAreaId = resolvedSearchParams.area;
  const initialAreaId =
    requestedAreaId && areas.some((a) => a.areaId === requestedAreaId)
      ? requestedAreaId
      : undefined;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHeader
        title={t.deliveries.pageTitle}
        description={t.deliveries.pageSubtitle}
        meta={
          session.orgName ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 aria-hidden="true" className="size-3.5 text-accent" />
              <span>{session.orgName}</span>
            </span>
          ) : undefined
        }
      />

      <DeliveryForm
        areas={areas}
        initialAreaId={initialAreaId}
        organizations={organizations}
        role={session.role}
      />

      <DeliveriesTable
        callerOrgId={session.orgId}
        deliveries={deliveries}
        role={session.role}
      />
    </div>
  );
}
