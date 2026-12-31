"use client";

import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";

import { useState, useSyncExternalStore, useTransition } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Avatar,
  Button,
  Chip,
  Drawer,
  Dropdown,
  Label,
  Separator,
} from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  BookOpen,
  Building2,
  ChevronDown,
  HeartHandshake,
  History,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Map as MapIcon,
  Menu,
  Repeat,
  Shield,
  Truck,
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { getUserAvatarUrl } from "@/lib/domain/avatars";
import { getInitials } from "@/lib/domain/format";
import type { UserRole } from "@/lib/domain/types";

export interface HeaderSessionSummary {
  email: string;
  fullName: string;
  role: UserRole;
  orgName: string | null;
}

interface HeaderProps {
  session?: HeaderSessionSummary | null;
}

function getRoleChipColor(
  role: UserRole,
): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

const subscribeScroll = (callback: () => void) => {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
};

const getScrollSnapshot = () => window.scrollY > 12;
const getServerScrollSnapshot = () => false;

export function Header({ session = null }: HeaderProps) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSigningOut, startSignOut] = useTransition();
  const isScrolled = useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );

  const dashboardHref =
    session?.role === "admin" ? "/admin" : "/dashboard";
  const activityHref =
    session?.role === "admin" ? "/admin/activity" : "/activity";

  const roleColor = session ? getRoleChipColor(session.role) : "accent";
  const roleLabel = session ? (t.common.roles[session.role] ?? session.role) : "";

  const navLinks = session
    ? [
        { href: "/", label: t.common.home, icon: Home },
        {
          href: dashboardHref,
          label:
            session.role === "admin" ? t.nav.adminDashboard : t.nav.dashboard,
          icon: session.role === "admin" ? Shield : LayoutDashboard,
        },
        { href: "/deliveries", label: t.nav.deliveries, icon: Truck },
        { href: "/exchange", label: t.nav.exchange, icon: Repeat },
        { href: activityHref, label: t.nav.activity, icon: History },
        { href: "/map", label: t.nav.coverageMap, icon: MapIcon },
        { href: "/docs", label: t.nav.docs, icon: BookOpen },
      ]
    : [
        { href: "/", label: t.common.home, icon: Home },
        { href: "/map", label: t.nav.coverageMap, icon: MapIcon },
        { href: "/docs", label: t.nav.docs, icon: BookOpen },
      ];

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/admin") {
      return (
        pathname.startsWith("/admin") &&
        !pathname.startsWith("/admin/activity")
      );
    }
    return pathname.startsWith(href);
  };

  const handleSignOut = () => {
    startSignOut(() => {
      void signOutAction();
    });
  };

  const firstName = session?.fullName.split(" ")[0] ?? "";

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        isScrolled
          ? "border-separator/80 bg-surface/85 shadow-xs backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        <NextLink
          href="/"
          className="flex min-w-0 shrink-0 items-center gap-2 rounded-xl py-0.5 sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-xs">
            <HeartHandshake aria-hidden="true" className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              {t.common.brandName}
            </span>
            <span
              className="hidden font-bengali text-[11px] text-muted sm:inline"
              lang="bn"
            >
              {t.common.brandTagline}
            </span>
          </span>
        </NextLink>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);

            return (
              <NextLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${buttonVariants({
                  variant: active ? "secondary" : "ghost",
                  size: "sm",
                })} inline-flex items-center gap-1.5 whitespace-nowrap`}
              >
                <Icon
                  aria-hidden="true"
                  className={`hidden size-3.5 xl:block ${active ? "text-accent" : "text-muted"}`}
                />
                <span>{item.label}</span>
              </NextLink>
            );
          })}

          <LanguageToggle className="ms-1.5" />

          {session ? (
            <div className="ms-1.5 flex items-center border-s border-separator ps-3">
              <Dropdown>
                <Dropdown.Trigger
                  aria-label="User profile menu"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface py-1 pe-2.5 ps-1 text-left transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <Avatar color={roleColor} size="sm">
                    <Avatar.Image
                      alt={session.fullName}
                      src={getUserAvatarUrl(session.email, session.role)}
                    />
                    <Avatar.Fallback>
                      {getInitials(session.fullName)}
                    </Avatar.Fallback>
                  </Avatar>
                  <div className="hidden flex-col leading-tight xl:flex">
                    <span className="text-xs font-semibold text-foreground">
                      {firstName}
                    </span>
                    <span className="text-[11px] text-muted">
                      {roleLabel}
                    </span>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-3.5 text-muted"
                  />
                </Dropdown.Trigger>

                <Dropdown.Popover className="w-[312px] sm:w-[324px]">
                  <div className="m-1.5 rounded-2xl border border-border/70 bg-surface-secondary/70 p-3.5">
                    <div className="flex items-start gap-3">
                      <Avatar
                        className="shrink-0 ring-2 ring-surface shadow-2xs"
                        color={roleColor}
                        size="md"
                      >
                        <Avatar.Image
                          alt={session.fullName}
                          src={getUserAvatarUrl(session.email, session.role)}
                        />
                        <Avatar.Fallback>
                          {getInitials(session.fullName)}
                        </Avatar.Fallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-sm font-bold leading-snug tracking-tight text-foreground">
                          {session.fullName}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                          <Mail
                            aria-hidden="true"
                            className="size-3 shrink-0 text-muted/80"
                          />
                          <span className="truncate">{session.email}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-separator/80 pt-2.5">
                      <Chip color={roleColor} size="sm" variant="soft">
                        <Chip.Label>{roleLabel}</Chip.Label>
                      </Chip>
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-muted">
                        <Building2
                          aria-hidden="true"
                          className="size-3 shrink-0 text-accent"
                        />
                        <span className="truncate">
                          {session.orgName ?? t.nav.noOrgAssigned}
                        </span>
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <Dropdown.Menu
                    aria-label="Account menu"
                    onAction={(key) => {
                      const actionKey = String(key);
                      if (actionKey === "signout") {
                        handleSignOut();
                        return;
                      }
                      router.push(actionKey);
                    }}
                  >
                    {session.role === "admin" ? (
                      <Dropdown.Item
                        id="/admin"
                        textValue={t.nav.adminDashboard}
                      >
                        <Shield className="size-4 shrink-0 text-accent" />
                        <Label>{t.nav.adminDashboard}</Label>
                      </Dropdown.Item>
                    ) : (
                      <Dropdown.Item id="/dashboard" textValue={t.nav.dashboard}>
                        <LayoutDashboard className="size-4 shrink-0 text-muted" />
                        <Label>{t.nav.dashboard}</Label>
                      </Dropdown.Item>
                    )}
                    <Dropdown.Item id="/deliveries" textValue={t.nav.deliveries}>
                      <Truck className="size-4 shrink-0 text-muted" />
                      <Label>{t.nav.deliveries}</Label>
                    </Dropdown.Item>
                    <Dropdown.Item id="/exchange" textValue={t.nav.exchange}>
                      <Repeat className="size-4 shrink-0 text-muted" />
                      <Label>{t.nav.exchange}</Label>
                    </Dropdown.Item>
                    <Dropdown.Item id={activityHref} textValue={t.nav.activity}>
                      <History className="size-4 shrink-0 text-muted" />
                      <Label>{t.nav.activity}</Label>
                    </Dropdown.Item>
                    <Dropdown.Item
                      id="signout"
                      isDisabled={isSigningOut}
                      textValue={t.nav.signOut}
                      variant="danger"
                    >
                      <LogOut className="size-4 shrink-0 text-danger" />
                      <Label>
                        {isSigningOut ? t.nav.signingOut : t.nav.signOut}
                      </Label>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          ) : (
            <NextLink
              href="/login"
              className={`${buttonVariants({ variant: "primary", size: "sm" })} ms-1.5 inline-flex items-center gap-1.5 whitespace-nowrap`}
            >
              <LogIn aria-hidden="true" className="size-3.5" />
              <span>{t.nav.signIn}</span>
            </NextLink>
          )}
        </nav>

        {/* Mobile navigation drawer */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <LanguageToggle size="sm" />
          {session ? (
            <Avatar
              className="hidden sm:inline-flex"
              color={roleColor}
              size="sm"
            >
              <Avatar.Image
                alt={session.fullName}
                src={getUserAvatarUrl(session.email, session.role)}
              />
              <Avatar.Fallback>{getInitials(session.fullName)}</Avatar.Fallback>
            </Avatar>
          ) : null}
          <Drawer isOpen={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <Button
              isIconOnly
              aria-label={t.nav.openMenuAria}
              size="sm"
              variant="secondary"
            >
              <Menu aria-hidden="true" className="size-4" />
            </Button>
            <Drawer.Backdrop variant="blur">
              <Drawer.Content placement="right">
                <Drawer.Dialog aria-label={t.nav.menuTitle}>
                  <Drawer.CloseTrigger />
                  <Drawer.Header>
                    <Drawer.Heading className="flex items-center gap-2">
                      <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <HeartHandshake aria-hidden="true" className="size-4" />
                      </span>
                      <span>{t.common.brandName}</span>
                    </Drawer.Heading>
                  </Drawer.Header>
                  <Drawer.Body className="flex flex-col gap-2 overflow-y-auto pt-2">
                    {session ? (
                      <div className="mb-3 rounded-2xl border border-border/80 bg-surface-secondary/70 p-3.5">
                        <div className="flex items-start gap-3">
                          <Avatar
                            className="shrink-0 ring-2 ring-surface shadow-2xs"
                            color={roleColor}
                            size="md"
                          >
                            <Avatar.Image
                              alt={session.fullName}
                              src={getUserAvatarUrl(
                                session.email,
                                session.role,
                              )}
                            />
                            <Avatar.Fallback>
                              {getInitials(session.fullName)}
                            </Avatar.Fallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="font-display text-sm font-bold leading-snug tracking-tight text-foreground">
                              {session.fullName}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                              <Mail
                                aria-hidden="true"
                                className="size-3 shrink-0 text-muted/80"
                              />
                              <span className="truncate">{session.email}</span>
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-separator/80 pt-2.5">
                          <Chip color={roleColor} size="sm" variant="soft">
                            <Chip.Label>{roleLabel}</Chip.Label>
                          </Chip>
                          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-muted">
                            <Building2
                              aria-hidden="true"
                              className="size-3 shrink-0 text-accent"
                            />
                            <span className="truncate">
                              {session.orgName ?? t.nav.noOrgAssigned}
                            </span>
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {navLinks.map((item) => {
                      const Icon = item.icon;
                      const active = isRouteActive(item.href);

                      return (
                        <NextLink
                          key={item.href}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`${buttonVariants({
                            variant: active ? "secondary" : "ghost",
                            fullWidth: true,
                          })} inline-flex items-center justify-start gap-2`}
                          onClick={() => setIsDrawerOpen(false)}
                        >
                          <Icon
                            aria-hidden="true"
                            className={`size-4 ${active ? "text-accent" : "text-muted"}`}
                          />
                          <span>{item.label}</span>
                        </NextLink>
                      );
                    })}
                  </Drawer.Body>
                  <Drawer.Footer>
                    {session ? (
                      <Button
                        fullWidth
                        isPending={isSigningOut}
                        variant="danger-soft"
                        onPress={() => {
                          setIsDrawerOpen(false);
                          handleSignOut();
                        }}
                      >
                        <LogOut aria-hidden="true" className="size-4" />
                        <span>
                          {isSigningOut ? t.nav.signingOut : t.nav.signOut}
                        </span>
                      </Button>
                    ) : (
                      <NextLink
                        href="/login"
                        className={`${buttonVariants({
                          variant: "primary",
                          fullWidth: true,
                        })} inline-flex items-center justify-center gap-2`}
                        onClick={() => setIsDrawerOpen(false)}
                      >
                        <LogIn aria-hidden="true" className="size-4" />
                        <span>{t.nav.signIn}</span>
                      </NextLink>
                    )}
                  </Drawer.Footer>
                </Drawer.Dialog>
              </Drawer.Content>
            </Drawer.Backdrop>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
