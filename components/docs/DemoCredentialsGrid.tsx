"use client";

import NextLink from "next/link";
import { Avatar, Card, Chip } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import { ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { CopyButton } from "@/components/docs/CopyButton";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { DEMO_ACCOUNTS, type DemoUserSeed } from "@/lib/demo-seed";
import { getUserAvatarUrl } from "@/lib/domain/avatars";
import { getInitials } from "@/lib/domain/format";

function getRoleChipColor(
  role: DemoUserSeed["role"],
): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

const ROLE_SCOPE_SUMMARY: Record<DemoUserSeed["key"], string> = {
  admin:
    "Full platform governance: manages areas, organizations, user accounts, deliveries, exchange moderation, coverage thresholds, and global org-grouped audit logs.",
  coordA:
    "Organization A coordinator: dispatches aid with duplicate checks, marks convoys delivered, claims/fulfills Exchange Board posts, and reviews Org A activity.",
  coordB:
    "Organization B coordinator: demonstrates cross-NGO conflict warnings, multi-organization coverage tracking, and peer-to-peer Exchange claims.",
  volunteerA:
    "Organization A field volunteer: logs planned relief dispatches, monitors union coverage status, views the Exchange Board, and inspects Org A activity.",
};

export function DemoCredentialsGrid() {
  const { t } = useLanguage();

  return (
    <div className="flex min-w-0 w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {DEMO_ACCOUNTS.map((account) => {
          const roleColor = getRoleChipColor(account.role);
          const roleLabel = t.common.roles[account.role] ?? account.role;

          return (
            <Card
              key={account.key}
              className="flex min-w-0 w-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-secondary/45 p-3.5 shadow-none sm:p-5"
            >
              <Card.Content className="flex min-w-0 w-full flex-col gap-3.5 p-0 sm:gap-4">
                {/* Identity Row */}
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <Avatar
                      className="size-10 shrink-0"
                      color={roleColor}
                      size="md"
                    >
                      <Avatar.Image
                        alt={account.fullName}
                        src={getUserAvatarUrl(account.email, account.role)}
                      />
                      <Avatar.Fallback>
                        {getInitials(account.fullName)}
                      </Avatar.Fallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="break-words font-display text-sm font-bold leading-snug text-foreground sm:text-base">
                        {account.fullName}
                      </span>
                      <span className="break-words text-xs text-muted sm:text-sm">
                        {account.orgLabel}
                      </span>
                    </div>
                  </div>
                  <Chip
                    className="shrink-0"
                    color={roleColor}
                    size="sm"
                    variant="soft"
                  >
                    <Chip.Label>{roleLabel}</Chip.Label>
                  </Chip>
                </div>

                {/* Role Capability Description */}
                <p className="break-words text-sm leading-relaxed text-muted">
                  {ROLE_SCOPE_SUMMARY[account.key]}
                </p>

                {/* Copyable Credential Fields */}
                <div className="min-w-0 w-full overflow-hidden rounded-xl border border-border bg-surface p-2.5 sm:p-3">
                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Mail
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted"
                        />
                        <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground sm:text-[13px]">
                          {account.email}
                        </code>
                      </div>
                      <CopyButton
                        ariaLabel={`Copy email for ${account.fullName}`}
                        value={account.email}
                      />
                    </div>

                    <div className="border-t border-separator/80 pt-2">
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <KeyRound
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-muted"
                          />
                          <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground sm:text-[13px]">
                            {account.password}
                          </code>
                        </div>
                        <CopyButton
                          ariaLabel={`Copy password for ${account.fullName}`}
                          value={account.password}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Card.Content>
            </Card>
          );
        })}
      </div>

      {/* Footer Quick Link to Login */}
      <div className="flex min-w-0 w-full flex-col items-start justify-between gap-3 rounded-xl border border-border bg-surface-secondary/60 px-3.5 py-3 sm:flex-row sm:items-center sm:px-4">
        <div className="flex min-w-0 items-start gap-2 text-sm text-muted sm:items-center">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-accent sm:mt-0"
          />
          <span className="min-w-0 break-words">
            Quick-fill role cards are ready directly at{" "}
            <a
              href="https://relieflink-bd.vercel.app/login"
              rel="noreferrer"
              target="_blank"
              className="break-all font-medium text-accent underline underline-offset-2"
            >
              https://relieflink-bd.vercel.app/login
            </a>
            .
          </span>
        </div>
        <NextLink
          href="/login"
          className={`${buttonVariants({ size: "sm", variant: "primary" })} w-full shrink-0 justify-center sm:w-auto`}
        >
          <span>{t.docsPage.openSignInBtn}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </NextLink>
      </div>
    </div>
  );
}
