"use client";

import { useMemo, useRef, useState } from "react";
import NextLink from "next/link";
import {
  Button,
  Card,
  Input,
  Label,
  ListBox,
  Meter,
  Select,
  Tabs,
  TextField,
} from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  Clock,
  Crosshair,
  MapPin,
  RotateCcw,
  Search,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { StatusChip } from "@/components/layout/StatusChip";
import { CoverageMap } from "@/components/map/CoverageMap";
import { Legend } from "@/components/map/Legend";
import { EmptyState } from "@/components/states/EmptyState";
import {
  COVERAGE_STATUS_META,
  type AreaCoverageDetail,
  type CoverageStatus,
} from "@/lib/domain/types";
import {
  formatMessage,
  formatNumber as formatLocaleNumber,
  toBengaliDigits,
} from "@/lib/i18n/dictionary";

interface CoverageExplorerProps {
  areas: AreaCoverageDetail[];
  thresholdPct: number;
  isSignedIn?: boolean;
}

type StatusFilter = "all" | CoverageStatus;

const BANGLA_STATUS_TEXT: Record<CoverageStatus, string> = {
  uncovered: "ত্রাণ পৌঁছায়নি",
  partial: "আংশিক কভারেজ",
  covered: "ত্রাণ পৌঁছেছে",
};

export function CoverageExplorer({
  areas,
  thresholdPct,
  isSignedIn = false,
}: CoverageExplorerProps) {
  const { locale, t, formatNumber } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [focusSignal, setFocusSignal] = useState(0);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const mapSectionRef = useRef<HTMLDivElement | null>(null);

  const districts = useMemo(() => {
    return Array.from(new Set(areas.map((a) => a.district))).sort();
  }, [areas]);

  const statusCounts = useMemo(() => {
    return areas.reduce(
      (acc, area) => {
        acc[area.status] += 1;
        return acc;
      },
      { uncovered: 0, partial: 0, covered: 0 },
    );
  }, [areas]);

  const filteredAreas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return areas.filter((area) => {
      if (statusFilter !== "all" && area.status !== statusFilter) return false;
      if (districtFilter !== "all" && area.district !== districtFilter)
        return false;
      if (
        query &&
        !area.name.toLowerCase().includes(query) &&
        !area.upazila.toLowerCase().includes(query) &&
        !area.district.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [areas, districtFilter, searchQuery, statusFilter]);

  const selectedArea = useMemo(
    () => filteredAreas.find((a) => a.areaId === selectedAreaId) ?? null,
    [filteredAreas, selectedAreaId],
  );

  const hasFilters =
    statusFilter !== "all" ||
    districtFilter !== "all" ||
    searchQuery.trim() !== "";

  function resetFilters() {
    setStatusFilter("all");
    setDistrictFilter("all");
    setSearchQuery("");
  }

  function getDispatchHref(targetAreaId: string) {
    const destination = `/deliveries?area=${encodeURIComponent(targetAreaId)}`;
    return isSignedIn
      ? destination
      : `/login?next=${encodeURIComponent(destination)}`;
  }

  const quickStatusPills: Array<{
    key: StatusFilter;
    label: string;
    count: number;
    dotHex?: string;
  }> = [
    { key: "all", label: t.common.all, count: areas.length },
    {
      key: "uncovered",
      label: t.common.status.uncovered,
      count: statusCounts.uncovered,
      dotHex: COVERAGE_STATUS_META.uncovered.hex,
    },
    {
      key: "partial",
      label: t.common.status.partial,
      count: statusCounts.partial,
      dotHex: COVERAGE_STATUS_META.partial.hex,
    },
    {
      key: "covered",
      label: t.common.status.covered,
      count: statusCounts.covered,
      dotHex: COVERAGE_STATUS_META.covered.hex,
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* 1-Click Quick-Filter Bar + Search Controls */}
      <Card variant="secondary">
        <Card.Content className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator/80 pb-3.5">
            <div
              aria-label="Quick status filter"
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              role="group"
            >
              {quickStatusPills.map((pill) => {
                const isActive = statusFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStatusFilter(pill.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? "border-accent bg-accent text-accent-foreground shadow-2xs"
                        : "border-border bg-surface text-foreground hover:border-accent/40 hover:text-accent"
                    }`}
                  >
                    {pill.dotHex ? (
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{
                          backgroundColor: isActive ? "#ffffff" : pill.dotHex,
                        }}
                      />
                    ) : null}
                    <span>{pill.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[11px] tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-surface-secondary text-muted"
                      }`}
                    >
                      {formatNumber(pill.count)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-muted tabular-nums">
                {formatMessage(
                  t.mapPage.showingAreasFormat,
                  {
                    shown: filteredAreas.length,
                    total: areas.length,
                  },
                  locale,
                )}
              </span>
              {hasFilters ? (
                <Button size="sm" variant="secondary" onPress={resetFilters}>
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {t.mapPage.resetBtn}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
            <Select
              fullWidth
              name="statusFilter"
              value={statusFilter}
              variant="primary"
              onChange={(key) => {
                if (key) setStatusFilter(String(key) as StatusFilter);
              }}
            >
              <Label>{t.mapPage.filterStatusLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="all" textValue="All statuses">
                    {formatMessage(
                      t.mapPage.allStatusesFormat,
                      { count: areas.length },
                      locale,
                    )}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="uncovered" textValue="Uncovered (0%)">
                    {t.mapPage.statusUncoveredOption}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="partial" textValue="Partial">
                    {formatMessage(
                      t.mapPage.statusPartialOptionFormat,
                      { max: thresholdPct - 1 },
                      locale,
                    )}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  <ListBox.Item id="covered" textValue="Covered">
                    {formatMessage(
                      t.mapPage.statusCoveredOptionFormat,
                      { threshold: thresholdPct },
                      locale,
                    )}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              fullWidth
              name="districtFilter"
              value={districtFilter}
              variant="primary"
              onChange={(key) => {
                if (key) setDistrictFilter(String(key));
              }}
            >
              <Label>{t.mapPage.filterDistrictLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  <ListBox.Item id="all" textValue={t.mapPage.allDistricts}>
                    {t.mapPage.allDistricts}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                  {districts.map((district) => (
                    <ListBox.Item
                      key={district}
                      id={district}
                      textValue={district}
                    >
                      {district}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <TextField
              name="searchArea"
              value={searchQuery}
              variant="primary"
              onChange={setSearchQuery}
            >
              <Label>
                <span className="inline-flex items-center gap-1.5">
                  <Search aria-hidden="true" className="size-3.5 text-muted" />
                  <span>{t.mapPage.searchLabel}</span>
                </span>
              </Label>
              <Input placeholder={t.mapPage.searchPlaceholder} />
            </TextField>
          </div>
        </Card.Content>
      </Card>

      {/* Mobile Map/List Tabs */}
      <div className="lg:hidden">
        <Tabs
          selectedKey={mobileView}
          onSelectionChange={(key) =>
            setMobileView(String(key) as "map" | "list")
          }
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="Coverage view switcher">
              <Tabs.Tab id="map">
                {t.mapPage.mobileMapTab}
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="list">
                {formatMessage(
                  t.mapPage.mobileListTabFormat,
                  { count: filteredAreas.length },
                  locale,
                )}
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>
      </div>

      {/* Synchronized Map + Area List (single map instance in DOM) */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div
          ref={mapSectionRef}
          className={`min-w-0 flex-col gap-3.5 lg:col-span-7 ${
            mobileView === "map" ? "flex" : "hidden lg:flex"
          }`}
        >
          <CoverageMap
            areas={filteredAreas}
            focusSignal={focusSignal}
            heightClass="h-[360px] sm:h-[480px] lg:h-[540px]"
            selectedAreaId={selectedAreaId}
            visibilityKey={mobileView}
            onClearSelection={() => setSelectedAreaId(null)}
            onSelectArea={(id) => setSelectedAreaId(id)}
          />

          {/* Selected Area Bangla Spotlight Strip */}
          {selectedArea ? (
            <div className="rounded-2xl border border-accent/35 bg-surface p-4 shadow-2xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-foreground">
                      {selectedArea.name}
                    </h3>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bengali text-xs font-semibold tabular-nums"
                      lang="bn"
                      style={{
                        backgroundColor: `${COVERAGE_STATUS_META[selectedArea.status].hex}18`,
                        color: COVERAGE_STATUS_META[selectedArea.status].hex,
                      }}
                    >
                      {BANGLA_STATUS_TEXT[selectedArea.status]} ·{" "}
                      {toBengaliDigits(selectedArea.coveragePct)}%
                    </span>
                  </div>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                    <MapPin aria-hidden="true" className="size-3.5 text-accent" />
                    <span>
                      {selectedArea.upazila}, {selectedArea.district}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <NextLink
                    href={getDispatchHref(selectedArea.areaId)}
                    className={`${buttonVariants({ variant: "primary", size: "sm" })} inline-flex items-center gap-1.5`}
                  >
                    <Truck aria-hidden="true" className="size-3.5" />
                    <span>{t.mapPage.dispatchHereBtn}</span>
                  </NextLink>
                  <button
                    type="button"
                    aria-label="Clear focused area"
                    onClick={() => setSelectedAreaId(null)}
                    className="inline-flex size-7 items-center justify-center rounded-lg border border-border bg-surface-secondary text-muted transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>

              <div
                className="mt-3 grid gap-3 border-t border-separator/80 pt-3 font-bengali text-xs sm:grid-cols-3"
                lang="bn"
              >
                <div className="flex items-start gap-2">
                  <Users
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-accent"
                  />
                  <div>
                    <p className="font-semibold text-foreground">সহায়তা পেয়েছে</p>
                    <p className="text-muted tabular-nums">
                      {formatLocaleNumber(selectedArea.householdsReached, "bn")}{" "}
                      /{" "}
                      {formatLocaleNumber(
                        selectedArea.affectedHouseholds,
                        "bn",
                      )}{" "}
                      পরিবার
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Truck
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-accent"
                  />
                  <div>
                    <p className="font-semibold text-foreground">
                      ত্রাণ দিয়েছে (
                      {formatLocaleNumber(selectedArea.deliveredCount, "bn")})
                    </p>
                    <p className="text-muted">
                      {selectedArea.deliveredOrgs.length > 0
                        ? selectedArea.deliveredOrgs.join(", ")
                        : "এখনো কোনো সংস্থা পৌঁছায়নি"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-accent"
                  />
                  <div>
                    <p className="font-semibold text-foreground">
                      পরিকল্পিত বিতরণ (
                      {formatLocaleNumber(selectedArea.plannedCount, "bn")})
                    </p>
                    <p className="text-muted">
                      {selectedArea.plannedOrgs.length > 0
                        ? selectedArea.plannedOrgs.join(", ")
                        : "কোনো পরিকল্পিত বিতরণ নেই"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <Legend thresholdPct={thresholdPct} />
        </div>

        <div
          className={`min-w-0 flex-col gap-3 lg:col-span-5 ${
            mobileView === "list" ? "flex" : "hidden lg:flex"
          }`}
        >
          {filteredAreas.length === 0 ? (
            <EmptyState
              title={t.mapPage.noMatchingTitle}
              description={t.mapPage.noMatchingDesc}
              action={
                <Button size="sm" variant="primary" onPress={resetFilters}>
                  {t.mapPage.resetFiltersBtn}
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-3 lg:max-h-[620px] lg:overflow-y-auto lg:pe-1">
              {filteredAreas.map((area) => {
                const isSelected = selectedAreaId === area.areaId;
                const statusMeta = COVERAGE_STATUS_META[area.status];

                return (
                  <Card
                    key={area.areaId}
                    variant={isSelected ? "tertiary" : "default"}
                    className={`transition-all ${
                      isSelected
                        ? "border-accent ring-1 ring-accent/30"
                        : "hover:border-accent/40"
                    }`}
                  >
                    <Card.Header className="gap-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Card.Title className="font-display text-base font-bold">
                            {area.name}
                          </Card.Title>
                          <Card.Description className="mt-0.5 inline-flex items-center gap-1 text-xs">
                            <MapPin
                              aria-hidden="true"
                              className="size-3 text-muted"
                            />
                            <span>
                              {area.upazila}, {area.district}
                            </span>
                          </Card.Description>
                        </div>
                        <StatusChip pct={area.coveragePct} status={area.status} />
                      </div>
                    </Card.Header>
                    <Card.Content className="flex flex-col gap-2.5 text-xs">
                      <Meter
                        aria-label={`${area.name} household coverage`}
                        color={statusMeta.chipColor}
                        size="sm"
                        value={area.coveragePct}
                      >
                        <Meter.Track>
                          <Meter.Fill />
                        </Meter.Track>
                      </Meter>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-muted tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Users
                            aria-hidden="true"
                            className="size-3.5 text-accent"
                          />
                          <span>
                            {t.mapPage.reachedLabel}{" "}
                            <strong className="text-foreground">
                              {formatNumber(area.householdsReached)}
                            </strong>{" "}
                            / {formatNumber(area.affectedHouseholds)}{" "}
                            {t.common.householdsLabel}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock
                            aria-hidden="true"
                            className="size-3 text-muted"
                          />
                          {formatMessage(
                            t.mapPage.plannedCountFormat,
                            { count: area.plannedCount },
                            locale,
                          )}
                        </span>
                      </div>

                      <p className="inline-flex items-start gap-1.5 text-muted">
                        <Truck
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-muted"
                        />
                        <span>
                          <span className="font-medium text-foreground">
                            {t.mapPage.deliveredByLabel}
                          </span>{" "}
                          {area.deliveredOrgs.length > 0
                            ? area.deliveredOrgs.join(", ")
                            : t.mapPage.noneYet}
                        </span>
                      </p>

                      {area.plannedOrgs.length > 0 ? (
                        <p className="text-muted">
                          <span className="font-medium text-foreground">
                            {t.mapPage.plannedByLabel}
                          </span>{" "}
                          {area.plannedOrgs.join(", ")}
                        </p>
                      ) : null}
                    </Card.Content>
                    <Card.Footer className="flex flex-col gap-2 pt-0 sm:flex-row sm:flex-wrap">
                      <Button
                        className="w-full sm:w-auto"
                        size="sm"
                        variant={isSelected ? "primary" : "secondary"}
                        onPress={() => {
                          setSelectedAreaId(area.areaId);
                          setFocusSignal((prev) => prev + 1);
                          setMobileView("map");
                          requestAnimationFrame(() => {
                            mapSectionRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                          });
                        }}
                      >
                        <Crosshair aria-hidden="true" className="size-3.5" />
                        {isSelected
                          ? t.mapPage.focusedOnMap
                          : t.mapPage.locateOnMap}
                      </Button>
                      <NextLink
                        href={getDispatchHref(area.areaId)}
                        className={`${buttonVariants({ variant: "secondary", size: "sm" })} inline-flex w-full items-center justify-center gap-1.5 sm:w-auto`}
                      >
                        <Truck
                          aria-hidden="true"
                          className="size-3.5 text-accent"
                        />
                        <span>{t.mapPage.dispatchHereBtn}</span>
                      </NextLink>
                    </Card.Footer>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
