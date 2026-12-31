"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chip,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
} from "@heroui/react";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  History,
  Layers,
  List,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import {
  formatActivityTimestamp,
  narrateActivity,
  type ActivityEntityType,
  type ActivityLogItem,
} from "@/lib/domain/activity";
import {
  getOrganizationAvatarUrl,
  getUserAvatarUrl,
} from "@/lib/domain/avatars";
import { buildActivityCsv, downloadCsvFile } from "@/lib/domain/csv";
import { getAvatarColor, getInitials } from "@/lib/domain/format";
import type { UserRole } from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface OrganizationOption {
  id: string;
  name: string;
  type: string;
}

interface ActivityTimelineProps {
  logs: ActivityLogItem[];
  mode: "organization" | "admin-grouped";
  organizations?: OrganizationOption[];
  tableMissing?: boolean;
  noOrgAssigned?: boolean;
}

type EntityFilter = "all" | ActivityEntityType;

const PLATFORM_GROUP_KEY = "__platform__";

function getRoleChipColor(
  role: UserRole,
): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

export function ActivityTimeline({
  logs,
  mode,
  organizations = [],
  tableMissing = false,
  noOrgAssigned = false,
}: ActivityTimelineProps) {
  const { locale, t, formatNumber } = useLanguage();
  const [entityFilter, setEntityFilter] = useState<EntityFilter>("all");
  const [orgFilter, setOrgFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grouped" | "feed">(
    mode === "admin-grouped" ? "grouped" : "feed",
  );
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({});

  const orgMetaById = useMemo(
    () => new Map(organizations.map((org, idx) => [org.id, { ...org, idx }])),
    [organizations],
  );

  const orgFilterOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const org of organizations) {
      map.set(org.id, org.name);
    }
    for (const log of logs) {
      if (log.orgId && log.orgName && !map.has(log.orgId)) {
        map.set(log.orgId, log.orgName);
      }
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [logs, organizations]);

  const hasPlatformLogs = useMemo(
    () => logs.some((log) => log.orgId === null),
    [logs],
  );

  const narratedLogs = useMemo(() => {
    return logs.map((log) => ({
      log,
      narrated: narrateActivity(log, locale),
      timestamp: formatActivityTimestamp(log.createdAt, locale),
    }));
  }, [locale, logs]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return narratedLogs.filter(({ log, narrated }) => {
      if (entityFilter !== "all" && log.entityType !== entityFilter) {
        return false;
      }
      if (mode === "admin-grouped" && orgFilter !== "all") {
        if (orgFilter === PLATFORM_GROUP_KEY) {
          if (log.orgId !== null) return false;
        } else if (log.orgId !== orgFilter) {
          return false;
        }
      }
      if (query) {
        const haystack = [
          log.actorName,
          log.orgName ?? "",
          narrated.title,
          narrated.sentence,
          narrated.entityLabel,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [entityFilter, mode, narratedLogs, orgFilter, searchQuery]);

  const groupedByOrg = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        orgId: string | null;
        orgName: string;
        orgType: string;
        orgIndex: number;
        items: typeof filteredItems;
        uniqueActors: number;
      }
    >();

    for (const item of filteredItems) {
      const key = item.log.orgId ?? PLATFORM_GROUP_KEY;
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(item);
        continue;
      }

      if (key === PLATFORM_GROUP_KEY) {
        groups.set(key, {
          key,
          orgId: null,
          orgName: t.activity.platformGovernanceGroup,
          orgType: t.activity.platformGovernanceType,
          orgIndex: 0,
          items: [item],
          uniqueActors: 0,
        });
      } else {
        const meta = orgMetaById.get(key);
        groups.set(key, {
          key,
          orgId: key,
          orgName: meta?.name ?? item.log.orgName ?? "Organization",
          orgType: meta?.type ?? t.activity.entityOrganization,
          orgIndex: meta?.idx ?? groups.size,
          items: [item],
          uniqueActors: 0,
        });
      }
    }

    for (const group of groups.values()) {
      group.uniqueActors = new Set(
        group.items.map((entry) => entry.log.actorEmail ?? entry.log.actorName),
      ).size;
    }

    return Array.from(groups.values());
  }, [
    filteredItems,
    orgMetaById,
    t.activity.entityOrganization,
    t.activity.platformGovernanceGroup,
    t.activity.platformGovernanceType,
  ]);

  const entityFilterOptions: Array<{ id: EntityFilter; label: string }> =
    mode === "admin-grouped"
      ? [
          { id: "all", label: t.activity.allEntities },
          { id: "delivery", label: t.activity.entityDelivery },
          { id: "exchange_post", label: t.activity.entityExchange },
          { id: "area", label: t.activity.entityArea },
          { id: "organization", label: t.activity.entityOrganization },
          { id: "user", label: t.activity.entityUser },
          { id: "settings", label: t.activity.entitySettings },
        ]
      : [
          { id: "all", label: t.activity.allEntities },
          { id: "delivery", label: t.activity.entityDelivery },
          { id: "exchange_post", label: t.activity.entityExchange },
        ];

  const hasFilters =
    entityFilter !== "all" || orgFilter !== "all" || searchQuery.trim() !== "";

  function resetFilters() {
    setEntityFilter("all");
    setOrgFilter("all");
    setSearchQuery("");
  }

  function toggleGroup(groupKey: string) {
    setCollapsedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  }

  function renderTimelineList(
    items: typeof filteredItems,
    showOrgChip: boolean,
  ) {
    return (
      <ol className="flex flex-col divide-y divide-separator/80">
        {items.map(({ log, narrated, timestamp }) => {
          const roleColor = getRoleChipColor(log.actorRole);
          const roleLabel = t.common.roles[log.actorRole] ?? log.actorRole;

          return (
            <li
              key={log.id}
              className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <Avatar
                  className="mt-0.5 shrink-0 ring-2 ring-surface-secondary"
                  color={roleColor}
                  size="sm"
                >
                  <Avatar.Image
                    alt={log.actorName}
                    src={getUserAvatarUrl(log.actorEmail ?? "", log.actorRole)}
                  />
                  <Avatar.Fallback>{getInitials(log.actorName)}</Avatar.Fallback>
                </Avatar>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {log.actorName}
                    </span>
                    <Chip color={roleColor} size="sm" variant="soft">
                      <Chip.Label>{roleLabel}</Chip.Label>
                    </Chip>
                    <Chip color={narrated.tone} size="sm" variant="soft">
                      <Chip.Label>{narrated.title}</Chip.Label>
                    </Chip>
                    <span className="rounded-full border border-border bg-surface-secondary/70 px-2 py-0.5 text-[11px] font-medium text-muted">
                      {narrated.entityLabel}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-foreground/90">
                    {narrated.sentence}
                  </p>

                  {showOrgChip ? (
                    <span className="text-xs font-medium text-muted">
                      {log.orgName ?? t.activity.platformGovernanceGroup}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 ps-11 text-xs text-muted tabular-nums sm:ps-0">
                <Clock aria-hidden="true" className="size-3.5 text-accent" />
                <span>{timestamp}</span>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {tableMissing ? (
        <Alert status="warning" className="rounded-2xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.activity.tableMissingTitle}</Alert.Title>
            <Alert.Description>{t.activity.tableMissingDesc}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {mode === "organization" && noOrgAssigned ? (
        <Alert status="default" className="rounded-2xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.activity.emptyTitle}</Alert.Title>
            <Alert.Description>{t.activity.noOrgNotice}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {/* Filter & View Switcher Bar */}
      <Card variant="secondary">
        <Card.Content className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator/80 pb-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Chip color="accent" size="sm" variant="soft">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                <Chip.Label>{t.activity.appendOnlyBadge}</Chip.Label>
              </Chip>
              <span className="text-xs font-medium text-muted tabular-nums">
                {formatMessage(
                  t.activity.showingEventsFormat,
                  { shown: filteredItems.length, total: logs.length },
                  locale,
                )}
              </span>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              {mode === "admin-grouped" ? (
                <div
                  role="group"
                  aria-label="Activity layout mode"
                  className="inline-flex w-full items-center rounded-full border border-border bg-surface p-0.5 sm:w-auto"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === "grouped"}
                    onClick={() => setViewMode("grouped")}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:flex-initial sm:px-3 sm:py-1 sm:text-xs ${
                      viewMode === "grouped"
                        ? "bg-accent text-accent-foreground shadow-2xs"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    <Layers aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>{t.activity.viewModeGrouped}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === "feed"}
                    onClick={() => setViewMode("feed")}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:flex-initial sm:px-3 sm:py-1 sm:text-xs ${
                      viewMode === "feed"
                        ? "bg-accent text-accent-foreground shadow-2xs"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    <List aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>{t.activity.viewModeFeed}</span>
                  </button>
                </div>
              ) : null}

              {hasFilters ? (
                <Button size="sm" variant="secondary" onPress={resetFilters}>
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {t.activity.resetFiltersBtn}
                </Button>
              ) : null}

              <Button
                isDisabled={filteredItems.length === 0}
                size="sm"
                variant="secondary"
                onPress={() => {
                  const csv = buildActivityCsv(
                    filteredItems.map((entry) => entry.log),
                    locale,
                  );
                  const today = new Date().toISOString().slice(0, 10);
                  downloadCsvFile(`relieflink-activity-${today}.csv`, csv);
                }}
              >
                <Download aria-hidden="true" className="size-3.5 text-accent" />
                <span>{t.activity.exportCsvBtn}</span>
              </Button>
            </div>
          </div>

          <div
            className={`grid gap-4 sm:grid-cols-2 ${
              mode === "admin-grouped" ? "lg:grid-cols-3" : "lg:grid-cols-2"
            } lg:items-end`}
          >
            <Select
              fullWidth
              name="entityFilter"
              value={entityFilter}
              variant="primary"
              onChange={(key) => {
                if (key) setEntityFilter(String(key) as EntityFilter);
              }}
            >
              <Label>{t.activity.filterEntityLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {entityFilterOptions.map((option) => (
                    <ListBox.Item
                      key={option.id}
                      id={option.id}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            {mode === "admin-grouped" ? (
              <Select
                fullWidth
                name="orgFilter"
                value={orgFilter}
                variant="primary"
                onChange={(key) => {
                  if (key) setOrgFilter(String(key));
                }}
              >
                <Label>{t.activity.filterOrgLabel}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="all" textValue={t.activity.allOrgs}>
                      {t.activity.allOrgs}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                    {hasPlatformLogs ? (
                      <ListBox.Item
                        id={PLATFORM_GROUP_KEY}
                        textValue={t.activity.platformGovernanceGroup}
                      >
                        {t.activity.platformGovernanceGroup}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ) : null}
                    {orgFilterOptions.map((org) => (
                      <ListBox.Item
                        key={org.id}
                        id={org.id}
                        textValue={org.name}
                      >
                        {org.name}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>
            ) : null}

            <TextField
              name="searchActivity"
              value={searchQuery}
              variant="primary"
              onChange={setSearchQuery}
            >
              <Label>
                <span className="inline-flex items-center gap-1.5">
                  <Search aria-hidden="true" className="size-3.5 text-muted" />
                  <span>{t.activity.searchLabel}</span>
                </span>
              </Label>
              <Input placeholder={t.activity.searchPlaceholder} />
            </TextField>
          </div>
        </Card.Content>
      </Card>

      {filteredItems.length === 0 ? (
        <EmptyState
          title={t.activity.emptyTitle}
          description={t.activity.emptyDesc}
          action={
            hasFilters ? (
              <Button size="sm" variant="primary" onPress={resetFilters}>
                {t.activity.resetFiltersBtn}
              </Button>
            ) : undefined
          }
        />
      ) : mode === "admin-grouped" && viewMode === "grouped" ? (
        <div className="flex flex-col gap-5">
          {groupedByOrg.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.key]);
            const latestTime = group.items[0]?.timestamp ?? "";

            return (
              <Card key={group.key} variant="default">
                <Card.Header className="border-b border-separator/80 bg-surface-secondary/45 py-4">
                  <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      {group.orgId ? (
                        <Avatar
                          className="shrink-0"
                          color={getAvatarColor(group.orgIndex)}
                          size="md"
                        >
                          <Avatar.Image
                            alt={group.orgName}
                            src={getOrganizationAvatarUrl(
                              group.orgId,
                              group.orgName,
                            )}
                          />
                          <Avatar.Fallback>
                            {getInitials(group.orgName)}
                          </Avatar.Fallback>
                        </Avatar>
                      ) : (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                          <Shield aria-hidden="true" className="size-5" />
                        </span>
                      )}

                      <div className="min-w-0">
                        <Card.Title className="font-display text-base font-bold text-foreground">
                          {group.orgName}
                        </Card.Title>
                        <Card.Description className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted tabular-nums">
                          <span>{group.orgType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Users
                              aria-hidden="true"
                              className="size-3 text-accent"
                            />
                            {formatMessage(
                              t.activity.orgMembersCountFormat,
                              { count: group.uniqueActors },
                              locale,
                            )}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.activity.latestActivityPrefix} {latestTime}
                          </span>
                        </Card.Description>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
                      <Chip color="accent" size="sm" variant="soft">
                        <Chip.Label className="tabular-nums">
                          {formatMessage(
                            t.activity.orgEventsCountFormat,
                            { count: group.items.length },
                            locale,
                          )}
                        </Chip.Label>
                      </Chip>
                      <Button
                        size="sm"
                        variant="secondary"
                        onPress={() => toggleGroup(group.key)}
                      >
                        {isCollapsed ? (
                          <ChevronDown aria-hidden="true" className="size-3.5" />
                        ) : (
                          <ChevronUp aria-hidden="true" className="size-3.5" />
                        )}
                        <span>
                          {isCollapsed
                            ? t.activity.expandGroupBtn
                            : t.activity.collapseGroupBtn}
                        </span>
                      </Button>
                    </div>
                  </div>
                </Card.Header>

                {!isCollapsed ? (
                  <Card.Content className="pt-2">
                    {renderTimelineList(group.items, false)}
                  </Card.Content>
                ) : null}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card variant="default">
          <Card.Header className="border-b border-separator/80 py-4">
            <div className="flex items-center justify-between gap-2">
              <Card.Title className="inline-flex items-center gap-2 font-display text-base font-bold">
                <History aria-hidden="true" className="size-4 text-accent" />
                <span>
                  {mode === "admin-grouped"
                    ? t.activity.viewModeFeed
                    : t.activity.pageTitle}
                </span>
              </Card.Title>
              <span className="text-xs font-semibold text-muted tabular-nums">
                {formatNumber(filteredItems.length)}
              </span>
            </div>
          </Card.Header>
          <Card.Content className="pt-2">
            {renderTimelineList(filteredItems, mode === "admin-grouped")}
          </Card.Content>
        </Card>
      )}
    </div>
  );
}
