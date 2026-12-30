"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@heroui/styles";
import {
  Building2,
  History,
  LayoutDashboard,
  MapPin,
  Repeat,
  Truck,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";

export function AdminNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const adminTabs = [
    { href: "/admin", label: t.admin.tabsOverview, icon: LayoutDashboard, exact: true },
    { href: "/admin/areas", label: t.admin.tabsAreas, icon: MapPin, exact: false },
    {
      href: "/admin/organizations",
      label: t.admin.tabsOrganizations,
      icon: Building2,
      exact: false,
    },
    { href: "/admin/users", label: t.admin.tabsUsers, icon: Users, exact: false },
    {
      href: "/admin/deliveries",
      label: t.admin.tabsDeliveries,
      icon: Truck,
      exact: false,
    },
    {
      href: "/admin/exchange",
      label: t.admin.tabsExchange,
      icon: Repeat,
      exact: false,
    },
    {
      href: "/admin/activity",
      label: t.admin.tabsActivity,
      icon: History,
      exact: false,
    },
  ] as const;

  return (
    <nav
      aria-label="Admin sections"
      className="no-scrollbar -mx-3.5 flex flex-nowrap gap-2 overflow-x-auto border-b border-separator px-3.5 pb-3.5 sm:mx-0 sm:px-0 md:flex-wrap md:overflow-visible md:pb-4"
    >
      {adminTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);

        return (
          <NextLink
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`${buttonVariants({
              variant: isActive ? "primary" : "secondary",
              size: "sm",
            })} inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap`}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            <span>{tab.label}</span>
          </NextLink>
        );
      })}
    </nav>
  );
}
