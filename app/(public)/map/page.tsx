import NextLink from "next/link";
import { buttonVariants } from "@heroui/styles";
import { Clock, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { CoverageExplorer } from "@/components/map/CoverageExplorer";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { formatMessage } from "@/lib/i18n/dictionary";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getPublicCoverageData,
  type PublicCoverageData,
} from "@/lib/services/coverage";

export const dynamic = "force-dynamic";

export default async function CoverageMapPage() {
  const { locale, t } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.mapPage.title} />
        <ErrorState
          title={t.mapPage.supabaseMissingTitle}
          description={t.mapPage.supabaseMissingDesc}
        />
      </div>
    );
  }

  let data: PublicCoverageData | null = null;
  let loadError: string | null = null;
  const session = await getSessionContext();

  try {
    data = await getPublicCoverageData();
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.mapPage.errorFallbackDesc;
  }

  if (loadError || !data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.mapPage.title} />
        <ErrorState
          title={t.mapPage.errorTitle}
          description={loadError ?? t.mapPage.errorFallbackDesc}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHeader
        title={t.mapPage.title}
        description={t.mapPage.subtitle}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <MapPin aria-hidden="true" className="size-3.5 text-accent" />
              <span>
                {formatMessage(
                  t.mapPage.metaUnionsFormat,
                  { count: data.areas.length },
                  locale,
                )}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock aria-hidden="true" className="size-3.5 text-accent" />
              <span>
                {formatMessage(
                  t.mapPage.metaWindowFormat,
                  {
                    days: data.stats.windowDays,
                    threshold: data.stats.thresholdPct,
                  },
                  locale,
                )}
              </span>
            </span>
          </>
        }
        actions={
          <NextLink
            href={session ? "/deliveries" : "/login"}
            className={buttonVariants({ variant: "primary" })}
          >
            {session ? t.mapPage.logDeliveryBtn : t.mapPage.coordinatorSignInBtn}
          </NextLink>
        }
      />

      <CoverageExplorer
        areas={data.areas}
        isSignedIn={Boolean(session)}
        thresholdPct={data.stats.thresholdPct}
      />
    </div>
  );
}
