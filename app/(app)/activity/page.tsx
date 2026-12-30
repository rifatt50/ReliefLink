import NextLink from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@heroui/styles";
import { Building2 } from "lucide-react";
import { ActivityTimeline } from "@/components/activity/ActivityTimeline";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { getServerI18n } from "@/lib/i18n/server";
import { getActivityLogsForSession } from "@/lib/services/activity";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const { t } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.activity.pageTitle} />
        <ErrorState
          title={t.activity.supabaseMissingTitle}
          description={t.activity.supabaseMissingDesc}
          action={
            <NextLink
              href="/login"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              {t.activity.goToSignInBtn}
            </NextLink>
          }
        />
      </div>
    );
  }

  const session = await getSessionContext();
  if (!session) {
    redirect("/login?next=/activity");
  }

  if (session.role === "admin") {
    redirect("/admin/activity");
  }

  let result: Awaited<ReturnType<typeof getActivityLogsForSession>> = {
    logs: [],
    tableMissing: false,
  };
  let loadError: string | null = null;

  try {
    result = await getActivityLogsForSession(session);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : t.activity.errorFallbackDesc;
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.activity.pageTitle} />
        <ErrorState title={t.activity.errorTitle} description={loadError} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHeader
        title={t.activity.pageTitle}
        description={t.activity.pageSubtitle}
        meta={
          session.orgName ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 aria-hidden="true" className="size-3.5 text-accent" />
              <span>{session.orgName}</span>
            </span>
          ) : undefined
        }
      />

      <ActivityTimeline
        logs={result.logs}
        mode="organization"
        noOrgAssigned={!session.orgId}
        tableMissing={result.tableMissing}
      />
    </div>
  );
}
