"use client";

import { usePathname, useRouter } from "next/navigation";
import { Breadcrumbs } from "@heroui/react";
import { Home } from "lucide-react";
import { RouterProvider } from "react-aria-components";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { Dictionary } from "@/lib/i18n/dictionary";

function formatSegmentLabel(
  segment: string,
  t: Dictionary,
  previousSegment?: string,
): string {
  if (segment === "exchange" && previousSegment === "admin") {
    return t.nav.exchange;
  }
  const segmentMap: Record<string, string> = {
    map: t.breadcrumbs.map,
    login: t.breadcrumbs.login,
    dashboard: t.breadcrumbs.dashboard,
    deliveries: t.breadcrumbs.deliveries,
    exchange: t.breadcrumbs.exchange,
    activity: t.breadcrumbs.activity,
    docs: t.breadcrumbs.docs,
    admin: t.breadcrumbs.admin,
    areas: t.breadcrumbs.areas,
    organizations: t.breadcrumbs.organizations,
    users: t.breadcrumbs.users,
  };
  const mapped = segmentMap[segment];
  if (mapped) {
    return mapped;
  }
  return decodeURIComponent(segment)
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function AppBreadcrumbs() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();

  if (!pathname || pathname === "/" || pathname === "/login") {
    return null;
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return null;
  }

  const items = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    const isLast = index === segments.length - 1;
    return {
      key: href,
      label: formatSegmentLabel(segment, t, segments[index - 1]),
      href: isLast ? undefined : href,
    };
  });

  return (
    <div className="mb-4 sm:mb-5">
      <RouterProvider navigate={(href) => router.push(href)}>
        <Breadcrumbs
          aria-label="Breadcrumb navigation"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm"
        >
          <Breadcrumbs.Item href="/">
            <span className="inline-flex items-center gap-1.5">
              <Home aria-hidden="true" className="size-3.5" />
              <span>{t.breadcrumbs.home}</span>
            </span>
          </Breadcrumbs.Item>
          {items.map((item) =>
            item.href ? (
              <Breadcrumbs.Item key={item.key} href={item.href}>
                {item.label}
              </Breadcrumbs.Item>
            ) : (
              <Breadcrumbs.Item key={item.key}>{item.label}</Breadcrumbs.Item>
            ),
          )}
        </Breadcrumbs>
      </RouterProvider>
    </div>
  );
}
