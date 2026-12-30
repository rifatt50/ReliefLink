import NextLink from "next/link";
import { Chip, Separator } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  ArrowUpRight,
  Compass,
  Home,
  LayoutDashboard,
  LogIn,
  Map as MapIcon,
  MapPinOff,
  Repeat,
  Truck,
} from "lucide-react";
import { getSessionContext } from "@/lib/auth/session";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFoundPage() {
  const [{ locale, t }, session] = await Promise.all([
    getServerI18n(),
    getSessionContext(),
  ]);

  const portalHref = session
    ? session.role === "admin"
      ? "/admin"
      : "/dashboard"
    : "/login";

  const quickLinks = [
    {
      href: "/deliveries",
      title: t.notFound.linkDeliveriesTitle,
      description: t.notFound.linkDeliveriesDesc,
      icon: Truck,
    },
    {
      href: "/exchange",
      title: t.notFound.linkExchangeTitle,
      description: t.notFound.linkExchangeDesc,
      icon: Repeat,
    },
    {
      href: portalHref,
      title: session
        ? t.notFound.linkPortalSignedInTitle
        : t.notFound.linkPortalSignedOutTitle,
      description: session
        ? t.notFound.linkPortalSignedInDesc
        : t.notFound.linkPortalSignedOutDesc,
      icon: session ? LayoutDashboard : LogIn,
    },
  ] as const;

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center py-4 sm:py-10">
      <section
        aria-labelledby="not-found-title"
        className="relative w-full overflow-hidden rounded-3xl border border-border/90 bg-surface/95 p-5 shadow-sm backdrop-blur-xs sm:p-10"
      >
        {/* Subtle ocean-teal radial accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none -top-20 -right-20 absolute size-64 rounded-full bg-accent/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none -bottom-24 -left-24 absolute size-64 rounded-full bg-[#0ea5a4]/10 blur-3xl"
        />

        <div className="relative flex flex-col items-center text-center">
          <Chip color="accent" size="sm" variant="soft">
            <Compass aria-hidden="true" className="size-3.5" />
            <Chip.Label className="tabular-nums">{t.notFound.badge}</Chip.Label>
          </Chip>

          {/* Stylized 404 / ৪০৪ visual motif */}
          <div className="mt-5 flex items-center justify-center gap-4 sm:gap-5">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/20 shadow-2xs sm:size-16">
              <MapPinOff aria-hidden="true" className="size-7 sm:size-8" />
            </span>
            <span
              className={`bg-gradient-to-br from-accent via-accent to-[#0ea5a4] bg-clip-text font-display text-6xl font-extrabold text-transparent tabular-nums sm:text-8xl ${
                locale === "bn"
                  ? "leading-[1.1] tracking-normal"
                  : "leading-none tracking-tight"
              }`}
            >
              {t.notFound.code}
            </span>
          </div>

          <h1
            id="not-found-title"
            className="mt-5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            {t.notFound.title}
          </h1>

          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {t.notFound.description}
          </p>

          {/* Primary & secondary recovery actions */}
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <NextLink
              href="/"
              className={`${buttonVariants({ variant: "primary", size: "lg" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
            >
              <Home aria-hidden="true" className="size-4" />
              <span>{t.notFound.primaryCta}</span>
            </NextLink>
            <NextLink
              href="/map"
              className={`${buttonVariants({ variant: "secondary", size: "lg" })} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
            >
              <MapIcon aria-hidden="true" className="size-4" />
              <span>{t.notFound.secondaryCta}</span>
            </NextLink>
          </div>
        </div>

        <Separator className="my-6 sm:my-8" />

        {/* Quick recovery navigation cards */}
        <div className="relative flex flex-col gap-3">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.12em] text-muted sm:text-start">
            {t.notFound.quickLinksHeading}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NextLink
                  key={item.href}
                  href={item.href}
                  className="group flex items-start justify-between gap-3 rounded-2xl border border-border/80 bg-surface-secondary/45 p-3.5 text-start transition-colors hover:border-accent/40 hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent shadow-2xs">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground group-hover:text-accent">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                  />
                </NextLink>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
