"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Chip,
  Input,
  Spinner,
  TextField,
} from "@heroui/react";
import {
  CheckCircle2,
  Clock,
  Droplets,
  HandHelping,
  MapPin,
  Package,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Shirt,
  Sparkles,
  Stethoscope,
  Tent,
  Utensils,
} from "lucide-react";
import {
  claimExchangePostAction,
  fulfillExchangePostAction,
} from "@/actions/exchange";
import { PostForm } from "@/components/exchange/PostForm";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import { formatBdDate } from "@/lib/domain/format";
import {
  type AreaCoverageSummary,
  type ExchangePostItem,
  type ItemCategory,
  type PostStatus,
  type PostType,
  type UserRole,
} from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface ExchangeBoardProps {
  posts: ExchangePostItem[];
  role: UserRole;
  callerOrgId: string | null;
  canPost?: boolean;
  areas?: AreaCoverageSummary[];
  organizations?: Array<{ id: string; name: string }>;
}

const POST_STATUS_COLORS: Record<PostStatus, "accent" | "warning" | "success"> =
  {
    open: "accent",
    claimed: "warning",
    fulfilled: "success",
  };

function getCategoryIcon(category: ItemCategory) {
  switch (category) {
    case "food":
      return Utensils;
    case "water":
      return Droplets;
    case "medicine":
      return Stethoscope;
    case "hygiene":
      return Sparkles;
    case "shelter":
      return Tent;
    case "clothing":
      return Shirt;
    default:
      return Package;
  }
}

export function ExchangeBoard({
  posts,
  role,
  callerOrgId,
  canPost = false,
  areas = [],
  organizations = [],
}: ExchangeBoardProps) {
  const router = useRouter();
  const { locale, t, formatNumber } = useLanguage();

  const [typeFilter, setTypeFilter] = useState<"all" | PostType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PostStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const metrics = useMemo(() => {
    return posts.reduce(
      (acc, post) => {
        if (post.type === "offer") {
          acc.offerTotal += 1;
          if (post.status === "open") {
            acc.openOffers += 1;
            acc.openOfferUnits += post.quantity;
          }
        } else {
          acc.requestTotal += 1;
          if (post.status === "open") {
            acc.openRequests += 1;
            acc.openRequestUnits += post.quantity;
          }
        }
        if (post.status === "open") acc.openTotal += 1;
        if (post.status === "claimed") acc.claimedTotal += 1;
        if (post.status === "fulfilled") acc.fulfilledTotal += 1;
        return acc;
      },
      {
        offerTotal: 0,
        requestTotal: 0,
        openOffers: 0,
        openOfferUnits: 0,
        openRequests: 0,
        openRequestUnits: 0,
        openTotal: 0,
        claimedTotal: 0,
        fulfilledTotal: 0,
      },
    );
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (typeFilter !== "all" && post.type !== typeFilter) return false;
      if (statusFilter !== "all" && post.status !== statusFilter) return false;
      if (query) {
        const categoryLabel = (
          t.common.categories[post.itemCategory] ?? post.itemCategory
        ).toLowerCase();
        const formattedDate = formatBdDate(post.createdAt, locale).toLowerCase();
        const haystack = [
          post.orgName,
          post.claimedByOrgName ?? "",
          post.areaName ?? "",
          post.district ?? "",
          categoryLabel,
          post.itemCategory,
          formattedDate,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [
    locale,
    posts,
    searchQuery,
    statusFilter,
    t.common.categories,
    typeFilter,
  ]);

  const hasFilters =
    typeFilter !== "all" ||
    statusFilter !== "all" ||
    searchQuery.trim() !== "";

  function resetFilters() {
    setTypeFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  }

  async function handleAction(postId: string, action: "claim" | "fulfill") {
    setBusyId(postId);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res =
        action === "claim"
          ? await claimExchangePostAction(postId)
          : await fulfillExchangePostAction(postId);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg(t.exchange.actionFailedMsg);
    } finally {
      setBusyId(null);
    }
  }

  const typePills: Array<{
    key: "all" | PostType;
    label: string;
    count: number;
  }> = [
    { key: "all", label: t.common.all, count: posts.length },
    { key: "offer", label: t.exchange.offersOnly, count: metrics.offerTotal },
    {
      key: "request",
      label: t.exchange.requestsOnly,
      count: metrics.requestTotal,
    },
  ];

  const statusPills: Array<{
    key: "all" | PostStatus;
    label: string;
    count: number;
  }> = [
    { key: "all", label: t.exchange.allStatuses, count: posts.length },
    { key: "open", label: t.common.status.open, count: metrics.openTotal },
    {
      key: "claimed",
      label: t.common.status.claimed,
      count: metrics.claimedTotal,
    },
    {
      key: "fulfilled",
      label: t.common.status.fulfilled,
      count: metrics.fulfilledTotal,
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* 1. 4-Card Live Exchange KPI Strip */}
      <section
        aria-label="Exchange activity metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
            <span className="truncate">{t.exchange.kpiOpenOffers}</span>
            <PackagePlus
              aria-hidden="true"
              className="size-4 shrink-0 text-accent"
            />
          </div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
            {formatNumber(metrics.openOffers)}
          </p>
          <p className="text-xs text-muted tabular-nums">
            {formatMessage(
              t.exchange.kpiUnitsFormat,
              { count: metrics.openOfferUnits },
              locale,
            )}
          </p>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
            <span className="truncate">{t.exchange.kpiOpenRequests}</span>
            <HandHelping
              aria-hidden="true"
              className="size-4 shrink-0 text-warning"
            />
          </div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
            {formatNumber(metrics.openRequests)}
          </p>
          <p className="text-xs text-muted tabular-nums">
            {formatMessage(
              t.exchange.kpiUnitsFormat,
              { count: metrics.openRequestUnits },
              locale,
            )}
          </p>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
            <span className="truncate">{t.exchange.kpiClaimedActive}</span>
            <Clock
              aria-hidden="true"
              className="size-4 shrink-0 text-warning"
            />
          </div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
            {formatNumber(metrics.claimedTotal)}
          </p>
          <p className="text-xs text-muted">{t.common.status.claimed}</p>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
            <span className="truncate">{t.exchange.kpiFulfilled}</span>
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0 text-success"
            />
          </div>
          <p className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-3xl">
            {formatNumber(metrics.fulfilledTotal)}
          </p>
          <p className="text-xs text-muted">{t.common.status.fulfilled}</p>
        </div>
      </section>

      {/* 2. Unified Filter & Action Command Bar */}
      <Card variant="secondary">
        <Card.Content className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 border-b border-separator/80 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              aria-label={t.exchange.filterTypeLabel}
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
              role="group"
            >
              {typePills.map((pill) => {
                const active = typeFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTypeFilter(pill.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? "border-accent bg-accent text-accent-foreground shadow-2xs"
                        : "border-border bg-surface text-foreground hover:border-accent/40 hover:text-accent"
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                        active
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

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              <span className="text-xs font-medium text-muted tabular-nums">
                {formatMessage(
                  t.exchange.showingPostsFormat,
                  {
                    shown: filteredPosts.length,
                    total: posts.length,
                  },
                  locale,
                )}
              </span>

              {canPost ? (
                <Button
                  className="w-full justify-center sm:w-auto"
                  size="sm"
                  variant="primary"
                  onPress={() => setIsModalOpen(true)}
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span>{t.exchange.newPostBtn}</span>
                </Button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              aria-label={t.exchange.filterStatusLabel}
              className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-0.5 sm:flex-wrap sm:overflow-visible"
              role="group"
            >
              {statusPills.map((pill) => {
                const active = statusFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(pill.key)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-surface text-muted hover:text-foreground"
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span className="text-[11px] opacity-80 tabular-nums">
                      ({formatNumber(pill.count)})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
              <TextField
                aria-label={t.common.search}
                className="w-full sm:w-72"
                value={searchQuery}
                variant="primary"
                onChange={setSearchQuery}
              >
                <div className="relative flex items-center">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 z-10 size-3.5 text-muted"
                  />
                  <Input
                    className="ps-8"
                    placeholder={t.exchange.searchPlaceholder}
                  />
                </div>
              </TextField>

              {hasFilters ? (
                <Button
                  className="w-full sm:w-auto"
                  size="sm"
                  variant="secondary"
                  onPress={resetFilters}
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>{t.exchange.resetBtn}</span>
                </Button>
              ) : null}
            </div>
          </div>
        </Card.Content>
      </Card>

      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.exchange.actionErrorTitle}</Alert.Title>
            <Alert.Description>{errorMsg}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {successMsg ? (
        <Alert status="success" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t.exchange.postSuccessTitle}</Alert.Title>
            <Alert.Description>{successMsg}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {/* 3. Minimal Exchange Cards Grid */}
      {filteredPosts.length === 0 ? (
        <EmptyState
          title={t.exchange.emptyTitle}
          description={t.exchange.emptyDesc}
          action={
            hasFilters ? (
              <Button size="sm" variant="secondary" onPress={resetFilters}>
                {t.exchange.resetFiltersBtn}
              </Button>
            ) : canPost ? (
              <Button
                size="sm"
                variant="primary"
                onPress={() => setIsModalOpen(true)}
              >
                <Plus aria-hidden="true" className="size-4" />
                <span>{t.exchange.emptyActionBtn}</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const isOwner = Boolean(callerOrgId && post.orgId === callerOrgId);
            const canClaim =
              role === "coordinator" && post.status === "open" && !isOwner;
            const canFulfill =
              post.status === "claimed" &&
              (role === "admin" || (role === "coordinator" && isOwner));
            const isBusy = busyId === post.id;
            const CategoryIcon = getCategoryIcon(post.itemCategory);
            const showFooter = Boolean(
              post.claimedByOrgName || canClaim || canFulfill,
            );

            return (
              <article
                key={post.id}
                className="flex flex-col justify-between gap-3.5 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent/40 sm:p-5"
              >
                <div className="flex flex-col gap-2.5">
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Chip
                        color={post.type === "offer" ? "accent" : "warning"}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>
                          {post.type === "offer"
                            ? t.exchange.typeOffer
                            : t.exchange.typeRequest}
                        </Chip.Label>
                      </Chip>
                      <Chip
                        color={POST_STATUS_COLORS[post.status]}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{t.common.status[post.status]}</Chip.Label>
                      </Chip>
                    </div>

                    <time
                      className="shrink-0 text-xs text-muted tabular-nums"
                      dateTime={post.createdAt.slice(0, 10)}
                    >
                      {formatBdDate(post.createdAt, locale)}
                    </time>
                  </div>

                  {/* Main Supply Title */}
                  <div className="flex items-center gap-2.5">
                    <CategoryIcon
                      aria-hidden="true"
                      className={`size-4 shrink-0 ${
                        post.type === "offer" ? "text-accent" : "text-warning"
                      }`}
                    />
                    <h3 className="font-display text-base font-bold tracking-tight text-foreground tabular-nums">
                      {formatMessage(
                        t.exchange.cardTitleFormat,
                        {
                          category: t.common.categories[post.itemCategory],
                          qty: post.quantity,
                        },
                        locale,
                      )}
                    </h3>
                  </div>

                  {/* Compact Organization & Location Line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className="font-medium text-foreground">
                      {post.orgName}
                    </span>
                    {isOwner ? (
                      <span className="rounded-full bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-muted">
                        {t.exchange.yourOrgBadge}
                      </span>
                    ) : null}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin
                        aria-hidden="true"
                        className="size-3 shrink-0 text-accent"
                      />
                      <span>
                        {post.areaName
                          ? `${post.areaName} (${post.district})`
                          : t.exchange.anyDistrictSuffix}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Minimal Footer */}
                {showFooter ? (
                  <div className="flex flex-col gap-2.5 border-t border-separator/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-muted">
                      {post.claimedByOrgName ? (
                        <span>
                          {t.exchange.claimedByLabel}{" "}
                          <strong className="font-semibold text-foreground">
                            {post.claimedByOrgName}
                          </strong>
                        </span>
                      ) : null}
                    </div>

                    {canClaim || canFulfill ? (
                      <div className="flex shrink-0 flex-wrap gap-2">
                        {canClaim ? (
                          <Button
                            className="w-full sm:w-auto"
                            isPending={isBusy}
                            size="sm"
                            variant="primary"
                            onPress={() => handleAction(post.id, "claim")}
                          >
                            {({ isPending }) => (
                              <>
                                {isPending ? (
                                  <Spinner color="current" size="sm" />
                                ) : null}
                                {isPending
                                  ? t.exchange.claimingBtn
                                  : post.type === "offer"
                                    ? t.exchange.claimOfferBtn
                                    : t.exchange.claimRequestBtn}
                              </>
                            )}
                          </Button>
                        ) : null}

                        {canFulfill ? (
                          <Button
                            className="w-full sm:w-auto"
                            isPending={isBusy}
                            size="sm"
                            variant="secondary"
                            onPress={() => handleAction(post.id, "fulfill")}
                          >
                            {({ isPending }) => (
                              <>
                                {isPending ? (
                                  <Spinner color="current" size="sm" />
                                ) : (
                                  <CheckCircle2
                                    aria-hidden="true"
                                    className="size-3.5 text-success"
                                  />
                                )}
                                {isPending
                                  ? t.exchange.fulfillingBtn
                                  : t.exchange.fulfillBtn}
                              </>
                            )}
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {canPost ? (
        <PostForm
          areas={areas}
          isOpen={isModalOpen}
          organizations={organizations}
          role={role}
          onOpenChange={setIsModalOpen}
          onPublished={(message) => setSuccessMsg(message)}
        />
      ) : null}
    </div>
  );
}
