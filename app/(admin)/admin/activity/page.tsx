import { ActivityTimeline } from "@/components/activity/ActivityTimeline";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { getServerI18n } from "@/lib/i18n/server";
import { getActivityLogsForSession } from "@/lib/services/activity";
import { getPublicCoverageData } from "@/lib/services/coverage";

export const dynamic = "force-dynamic";

export default async function AdminActivityPage() {
  const { t } = await getServerI18n();
  const session = await getSessionContext();
  if (!session || session.role !== "admin") {
    return null;
  }

  let result: Awaited<ReturnType<typeof getActivityLogsForSession>> = {
    logs: [],
    tableMissing: false,
  };
  let organizations: Array<{ id: string; name: string; type: string }> = [];
  let loadError: string | null = null;

  try {
    const [activityResult, coverage] = await Promise.all([
      getActivityLogsForSession(session, 250),
      getPublicCoverageData(),
    ]);
    result = activityResult;
    organizations = coverage.organizations.map((org) => ({
      id: org.id,
      name: org.name,
      type: org.type,
    }));
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : t.activity.errorFallbackDesc;
  }

  if (loadError) {
    return (
      <ErrorState title={t.activity.errorTitle} description={loadError} />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
          {t.activity.adminSectionTitle}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {t.activity.adminSectionSubtitle}
        </p>
      </div>

      <ActivityTimeline
        logs={result.logs}
        mode="admin-grouped"
        organizations={organizations}
        tableMissing={result.tableMissing}
      />
    </div>
  );
}
