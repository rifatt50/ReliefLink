"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chip,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  Spinner,
  Table,
  TextField,
} from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  HandHelping,
  MapPin,
  PackagePlus,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  deleteExchangePostAdminAction,
  updateAppSettingsAction,
  updateExchangePostAdminAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import { getOrganizationAvatarUrl } from "@/lib/domain/avatars";
import { formatBdDate, getAvatarColor, getInitials } from "@/lib/domain/format";
import {
  COVERAGE_STATUS_META,
  ITEM_CATEGORIES,
  ITEM_CATEGORY_LABELS,
  POST_STATUSES,
  POST_TYPES,
  type AppSettingsRecord,
  type AreaRecord,
  type ExchangePostItem,
  type ItemCategory,
  type OrganizationRecord,
  type PostStatus,
  type PostType,
} from "@/lib/domain/types";
import {
  adminExchangeUpdateSchema,
  appSettingsSchema,
} from "@/lib/validation/admin";

interface ExchangeManagerProps {
  posts: ExchangePostItem[];
  settings: AppSettingsRecord;
  areas: AreaRecord[];
  organizations: OrganizationRecord[];
}

const WINDOW_PRESETS = [3, 7, 14, 30] as const;
const THRESHOLD_PRESETS = [50, 70, 80, 90] as const;

export function ExchangeManager({
  posts,
  settings,
  areas,
  organizations,
}: ExchangeManagerProps) {
  const router = useRouter();
  const { locale } = useLanguage();

  const [windowDays, setWindowDays] = useState(
    String(settings.coverageWindowDays),
  );
  const [thresholdPct, setThresholdPct] = useState(
    String(settings.coveredThresholdPct),
  );

  const [settingsErrors, setSettingsErrors] = useState<Record<string, string>>(
    {},
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [typeFilter, setTypeFilter] = useState<"all" | PostType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PostStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<ExchangePostItem | null>(null);
  const [postType, setPostType] = useState<PostType>("offer");
  const [orgId, setOrgId] = useState("");
  const [areaId, setAreaId] = useState<string>("none");
  const [itemCategory, setItemCategory] = useState<ItemCategory>("food");
  const [quantity, setQuantity] = useState("100");
  const [postStatus, setPostStatus] = useState<PostStatus>("open");
  const [claimedByOrgId, setClaimedByOrgId] = useState<string>("none");
  const [postFieldErrors, setPostFieldErrors] = useState<
    Record<string, string>
  >({});
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSavingPost, setIsSavingPost] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ExchangePostItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const orgIndexById = useMemo(
    () => new Map(organizations.map((org, idx) => [org.id, idx])),
    [organizations],
  );

  const pulseMetrics = useMemo(() => {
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
    return posts.filter((p) => {
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!query) return true;

      const formattedDate = formatBdDate(p.createdAt, locale).toLowerCase();
      return (
        p.orgName.toLowerCase().includes(query) ||
        (p.claimedByOrgName ?? "").toLowerCase().includes(query) ||
        (p.areaName ?? "any").toLowerCase().includes(query) ||
        (p.district ?? "").toLowerCase().includes(query) ||
        ITEM_CATEGORY_LABELS[p.itemCategory].toLowerCase().includes(query) ||
        p.type.toLowerCase().includes(query) ||
        p.status.toLowerCase().includes(query) ||
        formattedDate.includes(query)
      );
    });
  }, [locale, posts, searchQuery, statusFilter, typeFilter]);

  const hasFilters =
    typeFilter !== "all" ||
    statusFilter !== "all" ||
    searchQuery.trim() !== "";

  function resetPostFilters() {
    setTypeFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  }

  const claimableOrgs = useMemo(
    () => organizations.filter((o) => o.id !== orgId),
    [orgId, organizations],
  );

  const previewWindow =
    windowDays.trim() !== "" && Number.isFinite(Number(windowDays))
      ? Math.min(90, Math.max(1, Math.round(Number(windowDays))))
      : settings.coverageWindowDays;

  const previewThreshold =
    thresholdPct.trim() !== "" && Number.isFinite(Number(thresholdPct))
      ? Math.min(100, Math.max(1, Math.round(Number(thresholdPct))))
      : settings.coveredThresholdPct;

  const isSettingsDirty =
    windowDays !== String(settings.coverageWindowDays) ||
    thresholdPct !== String(settings.coveredThresholdPct);

  function resetSettingsForm() {
    setWindowDays(String(settings.coverageWindowDays));
    setThresholdPct(String(settings.coveredThresholdPct));
    setSettingsErrors({});
  }

  function startEditPost(post: ExchangePostItem) {
    setEditingPost(post);
    setPostType(post.type);
    setOrgId(post.orgId);
    setAreaId(post.areaId ?? "none");
    setItemCategory(post.itemCategory);
    setQuantity(String(post.quantity));
    setPostStatus(post.status);
    setClaimedByOrgId(post.claimedByOrgId ?? "none");
    setPostFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  async function handleSaveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSettingsErrors({});

    const parsed = appSettingsSchema.safeParse({
      coverageWindowDays: windowDays,
      coveredThresholdPct: thresholdPct,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setSettingsErrors(next);
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid settings.");
      return;
    }

    setIsSavingSettings(true);
    try {
      const res = await updateAppSettingsAction(parsed.data);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg("Updated coverage window and threshold policy.");
      router.refresh();
    } catch {
      setErrorMsg("Failed updating coverage policy.");
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleSavePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingPost) return;
    setModalError(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    setPostFieldErrors({});

    const parsed = adminExchangeUpdateSchema.safeParse({
      id: editingPost.id,
      type: postType,
      orgId,
      areaId: areaId === "none" ? null : areaId,
      itemCategory,
      quantity,
      status: postStatus,
      claimedByOrgId:
        postStatus === "open"
          ? null
          : claimedByOrgId === "none"
            ? null
            : claimedByOrgId,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setPostFieldErrors(next);
      setModalError(
        parsed.error.issues[0]?.message ?? "Invalid exchange post details.",
      );
      return;
    }

    setIsSavingPost(true);
    try {
      const res = await updateExchangePostAdminAction(parsed.data);
      if (!res.ok) {
        setModalError(res.error);
        return;
      }
      setSuccessMsg("Updated exchange post.");
      setIsModalOpen(false);
      setEditingPost(null);
      router.refresh();
    } catch {
      setModalError("Failed updating exchange post.");
    } finally {
      setIsSavingPost(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await deleteExchangePostAdminAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg("Deleted exchange post.");
      if (editingPost?.id === deleteTarget.id) {
        setEditingPost(null);
        setIsModalOpen(false);
      }
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Failed deleting exchange post.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Action failed</Alert.Title>
            <Alert.Description>{errorMsg}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {successMsg ? (
        <Alert status="success" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Saved</Alert.Title>
            <Alert.Description>{successMsg}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      {/* Top 2-Column Split: Coverage Policy + Exchange Board Pulse */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Coverage Policy & Thresholds Card */}
        <Card variant="default" className="lg:col-span-7">
          <Card.Header className="flex flex-row items-start justify-between gap-3 border-b border-separator/80 pb-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <SlidersHorizontal aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <Card.Title className="font-display text-lg font-bold">
                  Coverage Policy &amp; Thresholds
                </Card.Title>
                <Card.Description>
                  Configure the active rolling window and household reach cutoff
                  used across the Coverage Map and duplicate warnings.
                </Card.Description>
              </div>
            </div>
          </Card.Header>

          <Card.Content className="flex flex-col gap-5 pt-4">
            {/* Live Classification Preview Strip */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border/80 bg-surface-secondary/50 px-3.5 py-2.5 text-xs tabular-nums">
              <span className="font-semibold text-foreground">
                Live rule preview:
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: COVERAGE_STATUS_META.uncovered.hex }}
                />
                <span>Uncovered 0%</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: COVERAGE_STATUS_META.partial.hex }}
                />
                <span>
                  Partial{" "}
                  {previewThreshold > 1 ? `1–${previewThreshold - 1}%` : "0%"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: COVERAGE_STATUS_META.covered.hex }}
                />
                <span>Covered ≥{previewThreshold}%</span>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-accent sm:ms-auto">
                <Clock aria-hidden="true" className="size-3.5" />
                <span>{previewWindow}d window</span>
              </span>
            </div>

            <Form
              className="flex flex-col gap-5"
              onSubmit={handleSaveSettings}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(settingsErrors.coverageWindowDays)}
                    name="coverageWindowDays"
                    type="number"
                    value={windowDays}
                    variant="primary"
                    onChange={(v) => {
                      setWindowDays(v);
                      setSettingsErrors((p) => ({
                        ...p,
                        coverageWindowDays: "",
                      }));
                    }}
                  >
                    <Label>Coverage Window (Days)</Label>
                    <Input max={90} min={1} step={1} />
                    {settingsErrors.coverageWindowDays ? (
                      <FieldError>
                        {settingsErrors.coverageWindowDays}
                      </FieldError>
                    ) : null}
                  </TextField>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {WINDOW_PRESETS.map((preset) => {
                      const active = windowDays === String(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setWindowDays(String(preset));
                            setSettingsErrors((p) => ({
                              ...p,
                              coverageWindowDays: "",
                            }));
                          }}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                            active
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-surface-secondary text-muted hover:border-accent/40 hover:text-foreground"
                          }`}
                        >
                          {preset}d
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(settingsErrors.coveredThresholdPct)}
                    name="coveredThresholdPct"
                    type="number"
                    value={thresholdPct}
                    variant="primary"
                    onChange={(v) => {
                      setThresholdPct(v);
                      setSettingsErrors((p) => ({
                        ...p,
                        coveredThresholdPct: "",
                      }));
                    }}
                  >
                    <Label>Covered Threshold (%)</Label>
                    <Input max={100} min={1} step={1} />
                    {settingsErrors.coveredThresholdPct ? (
                      <FieldError>
                        {settingsErrors.coveredThresholdPct}
                      </FieldError>
                    ) : null}
                  </TextField>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {THRESHOLD_PRESETS.map((preset) => {
                      const active = thresholdPct === String(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setThresholdPct(String(preset));
                            setSettingsErrors((p) => ({
                              ...p,
                              coveredThresholdPct: "",
                            }));
                          }}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                            active
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-surface-secondary text-muted hover:border-accent/40 hover:text-foreground"
                          }`}
                        >
                          {preset}%
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-separator/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-muted">
                  {isSettingsDirty
                    ? "Unsaved policy changes ready to apply."
                    : "Policy matches active map rules."}
                </span>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                  {isSettingsDirty ? (
                    <Button
                      className="w-full sm:w-auto"
                      isDisabled={isSavingSettings}
                      size="sm"
                      type="button"
                      variant="secondary"
                      onPress={resetSettingsForm}
                    >
                      <RotateCcw aria-hidden="true" className="size-3.5" />
                      <span>Reset</span>
                    </Button>
                  ) : null}
                  <Button
                    className="w-full sm:w-auto"
                    isDisabled={!isSettingsDirty}
                    isPending={isSavingSettings}
                    size="sm"
                    type="submit"
                    variant="primary"
                  >
                    {({ isPending }) => (
                      <>
                        {isPending ? (
                          <Spinner color="current" size="sm" />
                        ) : null}
                        {isPending ? "Saving..." : "Save coverage policy"}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Form>
          </Card.Content>
        </Card>

        {/* Right: Exchange Board Pulse Card */}
        <Card variant="default" className="flex flex-col justify-between lg:col-span-5">
          <Card.Header className="flex flex-row items-start justify-between gap-3 border-b border-separator/80 pb-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Repeat aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <Card.Title className="font-display text-lg font-bold">
                  Exchange Board Overview
                </Card.Title>
                <Card.Description>
                  Inter-agency surplus sharing and request fulfillment status.
                </Card.Description>
              </div>
            </div>
          </Card.Header>

          <Card.Content className="grid grid-cols-2 gap-3 pt-4">
            <div className="flex flex-col justify-between gap-1.5 rounded-2xl border border-border/75 bg-surface-secondary/45 p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>Open Offers</span>
                <PackagePlus
                  aria-hidden="true"
                  className="size-3.5 text-accent"
                />
              </div>
              <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                {pulseMetrics.openOffers}
              </p>
              <span className="text-[11px] text-muted tabular-nums">
                {pulseMetrics.openOfferUnits.toLocaleString()} units
              </span>
            </div>

            <div className="flex flex-col justify-between gap-1.5 rounded-2xl border border-border/75 bg-surface-secondary/45 p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>Open Requests</span>
                <HandHelping
                  aria-hidden="true"
                  className="size-3.5 text-warning"
                />
              </div>
              <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                {pulseMetrics.openRequests}
              </p>
              <span className="text-[11px] text-muted tabular-nums">
                {pulseMetrics.openRequestUnits.toLocaleString()} units
              </span>
            </div>

            <div className="flex flex-col justify-between gap-1.5 rounded-2xl border border-border/75 bg-surface-secondary/45 p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>In Progress</span>
                <Clock aria-hidden="true" className="size-3.5 text-warning" />
              </div>
              <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                {pulseMetrics.claimedTotal}
              </p>
              <span className="text-[11px] text-muted">Claimed posts</span>
            </div>

            <div className="flex flex-col justify-between gap-1.5 rounded-2xl border border-border/75 bg-surface-secondary/45 p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>Fulfilled</span>
                <CheckCircle2
                  aria-hidden="true"
                  className="size-3.5 text-success"
                />
              </div>
              <p className="font-display text-2xl font-extrabold text-foreground tabular-nums">
                {pulseMetrics.fulfilledTotal}
              </p>
              <span className="text-[11px] text-muted">Completed handoffs</span>
            </div>
          </Card.Content>

          <Card.Footer className="border-t border-separator/80 pt-3.5">
            <NextLink
              href="/exchange"
              className={`${buttonVariants({ variant: "secondary", fullWidth: true })} inline-flex items-center justify-center gap-1.5`}
            >
              <span>Open Exchange Board</span>
              <ArrowUpRight aria-hidden="true" className="size-4 text-accent" />
            </NextLink>
          </Card.Footer>
        </Card>
      </div>

      {/* Exchange Posts Moderation Card */}
      <Card variant="default">
        <Card.Header className="flex flex-col gap-4 border-b border-separator/80 pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Card.Title className="font-display text-lg font-bold">
                Exchange Posts Moderation ({posts.length})
              </Card.Title>
              <Card.Description>
                Edit item details, statuses, or claimed agency assignments across
                inter-agency exchange posts.
              </Card.Description>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
              <TextField
                aria-label="Search exchange posts"
                className="w-full sm:w-64"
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
                    placeholder="Search org, item, area, status..."
                  />
                </div>
              </TextField>

              <NextLink
                href="/exchange"
                className={`${buttonVariants({ variant: "primary" })} inline-flex w-full items-center justify-center gap-1.5 sm:w-auto`}
              >
                <Plus aria-hidden="true" className="size-4" />
                <span>New Post</span>
              </NextLink>
            </div>
          </div>

          {/* 1-Click Type & Status Filter Pills */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: "all", label: "All", count: posts.length },
                  {
                    key: "offer",
                    label: "Offers",
                    count: pulseMetrics.offerTotal,
                  },
                  {
                    key: "request",
                    label: "Requests",
                    count: pulseMetrics.requestTotal,
                  },
                ] as const
              ).map((pill) => {
                const active = typeFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTypeFilter(pill.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-surface-secondary/60 text-foreground hover:border-accent/40"
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span className="text-[11px] opacity-80 tabular-nums">
                      ({pill.count})
                    </span>
                  </button>
                );
              })}

              <span
                aria-hidden="true"
                className="mx-1 hidden h-4 w-px bg-separator sm:inline-block"
              />

              {(
                [
                  { key: "all", label: "All statuses", count: posts.length },
                  {
                    key: "open",
                    label: "Open",
                    count: pulseMetrics.openTotal,
                  },
                  {
                    key: "claimed",
                    label: "Claimed",
                    count: pulseMetrics.claimedTotal,
                  },
                  {
                    key: "fulfilled",
                    label: "Fulfilled",
                    count: pulseMetrics.fulfilledTotal,
                  },
                ] as const
              ).map((pill) => {
                const active = statusFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(pill.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-surface text-muted hover:text-foreground"
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span className="text-[11px] opacity-80 tabular-nums">
                      ({pill.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {hasFilters ? (
              <Button
                className="w-full sm:w-auto"
                size="sm"
                variant="secondary"
                onPress={resetPostFilters}
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                <span>Reset filters</span>
              </Button>
            ) : null}
          </div>
        </Card.Header>

        <Card.Content className="pt-4">
          {posts.length === 0 ? (
            <EmptyState
              description="Offers and requests published by coordinators appear here for moderation."
              title="No exchange posts yet"
            />
          ) : filteredPosts.length === 0 ? (
            <EmptyState
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={resetPostFilters}
                >
                  Reset filters
                </Button>
              }
              description="No exchange posts match the selected filters."
              title="No matching posts"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content
                  aria-label="Exchange posts"
                  className="min-w-[820px]"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>Type</Table.Column>
                    <Table.Column>Organization</Table.Column>
                    <Table.Column>Item &amp; Qty</Table.Column>
                    <Table.Column>Target Area</Table.Column>
                    <Table.Column>Posted</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column>Claimed By</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredPosts.map((p) => {
                      const orgIdx = orgIndexById.get(p.orgId) ?? 0;
                      return (
                        <Table.Row key={p.id}>
                          <Table.Cell>
                            <Chip
                              color={p.type === "offer" ? "accent" : "warning"}
                              size="sm"
                              variant="soft"
                            >
                              <Chip.Label className="capitalize">
                                {p.type}
                              </Chip.Label>
                            </Chip>
                          </Table.Cell>
                          <Table.Cell className="font-medium text-foreground">
                            <div className="flex items-center gap-2.5">
                              <Avatar
                                className="shrink-0"
                                color={getAvatarColor(orgIdx)}
                                size="sm"
                              >
                                <Avatar.Image
                                  alt={p.orgName}
                                  src={getOrganizationAvatarUrl(
                                    p.orgId,
                                    p.orgName,
                                  )}
                                />
                                <Avatar.Fallback>
                                  {getInitials(p.orgName)}
                                </Avatar.Fallback>
                              </Avatar>
                              <span>{p.orgName}</span>
                            </div>
                          </Table.Cell>
                          <Table.Cell className="tabular-nums">
                            {ITEM_CATEGORY_LABELS[p.itemCategory]} (
                            {p.quantity.toLocaleString()})
                          </Table.Cell>
                          <Table.Cell>
                            <span className="inline-flex items-center gap-1 text-xs text-muted">
                              <MapPin
                                aria-hidden="true"
                                className="size-3 shrink-0 text-accent"
                              />
                              <span>
                                {p.areaName
                                  ? `${p.areaName} (${p.district})`
                                  : "Any district"}
                              </span>
                            </span>
                          </Table.Cell>
                          <Table.Cell className="text-xs text-muted tabular-nums">
                            {formatBdDate(p.createdAt, locale)}
                          </Table.Cell>
                          <Table.Cell>
                            <Chip
                              color={
                                p.status === "fulfilled"
                                  ? "success"
                                  : p.status === "claimed"
                                    ? "warning"
                                    : "accent"
                              }
                              size="sm"
                              variant="soft"
                            >
                              <Chip.Label className="capitalize">
                                {p.status}
                              </Chip.Label>
                            </Chip>
                          </Table.Cell>
                          <Table.Cell>{p.claimedByOrgName ?? "—"}</Table.Cell>
                          <Table.Cell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onPress={() => startEditPost(p)}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="danger-soft"
                                onPress={() => setDeleteTarget(p)}
                              >
                                Delete
                              </Button>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          )}
        </Card.Content>
      </Card>

      <Modal.Backdrop
        isDismissable={!isSavingPost}
        isOpen={isModalOpen}
        variant="blur"
        onOpenChange={(open) => {
          if (!isSavingPost) setIsModalOpen(open);
        }}
      >
        <Modal.Container placement="center" scroll="outside">
          <Modal.Dialog className="mx-3 w-[calc(100%-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:mx-0 sm:w-[580px] sm:max-w-[580px]">
            <Modal.CloseTrigger />
            <Modal.Header className="mb-5 flex flex-row items-center gap-3.5 border-b border-separator pb-4 pe-9">
              <Modal.Icon className="size-10 shrink-0 rounded-xl bg-accent/10 text-accent">
                <Repeat aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <div className="flex min-w-0 flex-col gap-0.5">
                <Modal.Heading className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
                  Edit Exchange Post
                </Modal.Heading>
                <p className="text-xs text-muted">
                  Moderate post type, supply details, status, and claiming
                  organization.
                </p>
              </div>
            </Modal.Header>

            <Form onSubmit={handleSavePost}>
              <Modal.Body className="flex flex-col gap-4">
                {modalError ? (
                  <Alert status="danger" className="rounded-xl">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Check post details</Alert.Title>
                      <Alert.Description>{modalError}</Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    name="type"
                    value={postType}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setPostType(String(k) as PostType);
                    }}
                  >
                    <Label>Post Type</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {POST_TYPES.map((t) => (
                          <ListBox.Item key={t} id={t} textValue={t}>
                            <span className="capitalize">{t}</span>
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  <Select
                    fullWidth
                    isRequired
                    name="orgId"
                    value={orgId || null}
                    variant="primary"
                    onChange={(k) => {
                      if (!k) return;
                      const nextOrg = String(k);
                      setOrgId(nextOrg);
                      if (claimedByOrgId === nextOrg) {
                        const fallback = organizations.find(
                          (o) => o.id !== nextOrg,
                        );
                        setClaimedByOrgId(fallback?.id ?? "none");
                      }
                    }}
                  >
                    <Label>Posting Organization</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {organizations.map((o) => (
                          <ListBox.Item
                            key={o.id}
                            id={o.id}
                            textValue={o.name}
                          >
                            {o.name}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    name="itemCategory"
                    value={itemCategory}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setItemCategory(String(k) as ItemCategory);
                    }}
                  >
                    <Label>Item Category</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {ITEM_CATEGORIES.map((c) => (
                          <ListBox.Item
                            key={c}
                            id={c}
                            textValue={ITEM_CATEGORY_LABELS[c]}
                          >
                            {ITEM_CATEGORY_LABELS[c]}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(postFieldErrors.quantity)}
                    name="quantity"
                    type="number"
                    value={quantity}
                    variant="primary"
                    onChange={(v) => {
                      setQuantity(v);
                      setPostFieldErrors((p) => ({ ...p, quantity: "" }));
                    }}
                  >
                    <Label>Quantity (units)</Label>
                    <Input min={1} step={1} />
                    {postFieldErrors.quantity ? (
                      <FieldError>{postFieldErrors.quantity}</FieldError>
                    ) : null}
                  </TextField>
                </div>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    name="areaId"
                    value={areaId}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setAreaId(String(k));
                    }}
                  >
                    <Label>Target Area</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        <ListBox.Item id="none" textValue="Any affected area">
                          Any affected area
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                        {areas.map((a) => (
                          <ListBox.Item
                            key={a.id}
                            id={a.id}
                            textValue={`${a.name} (${a.district})`}
                          >
                            {a.name} ({a.district})
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  <Select
                    fullWidth
                    name="status"
                    value={postStatus}
                    variant="primary"
                    onChange={(k) => {
                      if (!k) return;
                      const nextStatus = String(k) as PostStatus;
                      setPostStatus(nextStatus);
                      if (
                        nextStatus !== "open" &&
                        (claimedByOrgId === "none" || claimedByOrgId === orgId)
                      ) {
                        const firstOther = claimableOrgs[0];
                        if (firstOther) setClaimedByOrgId(firstOther.id);
                      }
                      setPostFieldErrors((p) => ({ ...p, claimedByOrgId: "" }));
                    }}
                  >
                    <Label>Status</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {POST_STATUSES.map((s) => (
                          <ListBox.Item key={s} id={s} textValue={s}>
                            <span className="capitalize">{s}</span>
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>

                {postStatus !== "open" ? (
                  <Select
                    fullWidth
                    isRequired
                    isInvalid={Boolean(postFieldErrors.claimedByOrgId)}
                    name="claimedByOrgId"
                    value={claimedByOrgId === "none" ? null : claimedByOrgId}
                    variant="primary"
                    onChange={(k) => {
                      setClaimedByOrgId(k ? String(k) : "none");
                      setPostFieldErrors((p) => ({ ...p, claimedByOrgId: "" }));
                    }}
                  >
                    <Label>Claimed By Organization</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {claimableOrgs.map((o) => (
                          <ListBox.Item
                            key={o.id}
                            id={o.id}
                            textValue={o.name}
                          >
                            {o.name}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                    {postFieldErrors.claimedByOrgId ? (
                      <FieldError>{postFieldErrors.claimedByOrgId}</FieldError>
                    ) : null}
                  </Select>
                ) : null}
              </Modal.Body>

              <Modal.Footer className="mt-6 flex flex-col-reverse gap-2 border-t border-separator pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
                <Button
                  className="w-full sm:w-auto"
                  isDisabled={isSavingPost}
                  variant="secondary"
                  onPress={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="w-full sm:w-auto"
                  isPending={isSavingPost}
                  type="submit"
                  variant="primary"
                >
                  {({ isPending }) => (
                    <>
                      {isPending ? <Spinner color="current" size="sm" /> : null}
                      {isPending ? "Saving..." : "Save post"}
                    </>
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <ConfirmDeleteDialog
        description={`Delete this ${deleteTarget?.type ?? ""} post by "${deleteTarget?.orgName ?? ""}"?`}
        isDeleting={isDeleting}
        isOpen={Boolean(deleteTarget)}
        title="Delete exchange post?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
