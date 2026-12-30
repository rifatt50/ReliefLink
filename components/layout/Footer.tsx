import NextLink from "next/link";
import { Separator } from "@heroui/react";
import {
  ArrowUpRight,
  HeartHandshake,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { getServerI18n } from "@/lib/i18n/server";

export async function Footer() {
  const { t } = await getServerI18n();

  const platformLinks = [
    { href: "/", label: t.footer.linkOverview },
    { href: "/map", label: t.footer.linkCoverageMap },
    { href: "/deliveries", label: t.footer.linkDeliveries },
    { href: "/exchange", label: t.footer.linkExchange },
  ] as const;

  const partnerLinks = [
    { href: "/login", label: t.footer.linkPartnerSignIn },
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/admin", label: t.nav.adminConsole },
  ] as const;

  return (
    <footer className="mt-auto border-t border-separator/90 bg-surface/90 backdrop-blur-xs">
      <div className="mx-auto max-w-[1360px] px-3.5 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand & Mission (5 cols on lg) */}
          <div className="flex flex-col gap-4 sm:col-span-12 lg:col-span-5">
            <NextLink href="/" className="inline-flex w-fit items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-xs">
                <HeartHandshake aria-hidden="true" className="size-5" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-display text-lg font-bold leading-none text-foreground">
                  {t.common.brandName}
                </span>
                <span
                  className="mt-1 font-bengali text-xs text-muted"
                  lang="bn"
                >
                  {t.common.brandTagline}
                </span>
              </div>
            </NextLink>

            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {t.footer.description}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary/80 px-3 py-1 text-xs font-medium text-foreground">
                <ShieldCheck
                  aria-hidden="true"
                  className="size-3.5 text-accent"
                />
                {t.footer.sdgBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary/80 px-3 py-1 text-xs font-medium text-muted">
                <MapPin aria-hidden="true" className="size-3.5 text-accent" />
                {t.footer.regionNote}
              </span>
            </div>
          </div>

          {/* Column 2: Platform Links (2 cols on lg) */}
          <nav
            aria-label="Platform navigation"
            className="flex flex-col gap-3 sm:col-span-4 lg:col-span-2"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
              {t.footer.platformHeading}
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm text-muted">
              {platformLinks.map((item) => (
                <li key={item.href}>
                  <NextLink
                    href={item.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </NextLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Partner Access Links (2 cols on lg) */}
          <nav
            aria-label="Partner access navigation"
            className="flex flex-col gap-3 sm:col-span-4 lg:col-span-2"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
              {t.footer.partnerHeading}
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm text-muted">
              {partnerLinks.map((item) => (
                <li key={item.href}>
                  <NextLink
                    href={item.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </NextLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Transparency & Docs Card (3 cols on lg) */}
          <div className="flex flex-col gap-3 sm:col-span-4 lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
              {t.footer.transparencyHeading}
            </h2>
            <div className="flex flex-col gap-2.5 rounded-2xl border border-border/80 bg-surface-secondary/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <ShieldCheck
                  aria-hidden="true"
                  className="size-3.5 text-accent"
                />
                {t.footer.eyebrow}
              </p>
              <p className="text-xs leading-relaxed text-muted">
                {t.footer.transparencyBody}
              </p>
              <NextLink
                href="/docs"
                className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-foreground"
              >
                <span>{t.footer.viewDocsCta}</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </NextLink>
            </div>
          </div>
        </div>

        <Separator className="my-6 sm:my-8" />

        <div className="flex flex-col gap-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-success"
              />
              {t.footer.statusHealthy}
            </span>
            <NextLink
              href="/docs"
              className="font-medium text-muted transition-colors hover:text-foreground"
            >
              {t.footer.linkDocs}
            </NextLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
