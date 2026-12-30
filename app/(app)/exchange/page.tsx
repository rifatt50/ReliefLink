import NextLink from "next/link";
import { redirect } from "next/navigation";
import { Alert } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { Building2 } from "lucide-react";
import { ExchangeBoard } from "@/components/exchange/ExchangeBoard";
import { PostForm } from "@/components/exchange/PostForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorState } from "@/components/states/ErrorState";
import { getSessionContext } from "@/lib/auth/session";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { getServerI18n } from "@/lib/i18n/server";
import {
  getAreasWithCoverage,
  getOrganizationsList,
} from "@/lib/services/deliveries";
import { getExchangePosts } from "@/lib/services/exchange";

export const dynamic = "force-dynamic";

export default async function ExchangePage() {
  const { t } = await getServerI18n();

  if (!hasPublicSupabaseEnv()) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.exchange.pageTitle} />
        <ErrorState
          title={t.exchange.supabaseMissingTitle}
          description={t.exchange.supabaseMissingDesc}
          action={
            <NextLink
              href="/login"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              {t.exchange.goToSignInBtn}
            </NextLink>
          }
        />
      </div>
    );
  }

  const session = await getSessionContext();
  if (!session) {
    redirect("/login?next=/exchange");
  }

  let posts: Awaited<ReturnType<typeof getExchangePosts>> = [];
  let areas: Awaited<ReturnType<typeof getAreasWithCoverage>> = [];
  let organizations: Awaited<ReturnType<typeof getOrganizationsList>> = [];
  let loadError: string | null = null;

  try {
    [posts, areas, organizations] = await Promise.all([
      getExchangePosts(),
      getAreasWithCoverage(),
      session.role === "admin" ? getOrganizationsList() : Promise.resolve([]),
    ]);
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : t.exchange.errorFallbackDesc;
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={t.exchange.pageTitle} />
        <ErrorState title={t.exchange.errorTitle} description={loadError} />
      </div>
    );
  }

  const canPost = session.role === "coordinator" || session.role === "admin";

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PageHeader
        title={t.exchange.pageTitle}
        description={t.exchange.pageSubtitle}
        meta={
          session.orgName ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 aria-hidden="true" className="size-3.5 text-accent" />
              <span>{session.orgName}</span>
            </span>
          ) : undefined
        }
      />

      {canPost ? (
        <PostForm
          areas={areas}
          organizations={organizations}
          role={session.role}
        />
      ) : (
        <Alert status="default" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.exchange.volunteerBannerTitle}</Alert.Title>
            <Alert.Description>{t.exchange.volunteerBannerDesc}</Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      <ExchangeBoard
        callerOrgId={session.orgId}
        posts={posts}
        role={session.role}
      />
    </div>
  );
}
