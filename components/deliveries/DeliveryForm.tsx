"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Chip,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Meter,
  Select,
  Spinner,
  TextField,
} from "@heroui/react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Truck,
  X,
} from "lucide-react";
import { ConflictDialog } from "@/components/deliveries/ConflictDialog";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { StatusChip } from "@/components/layout/StatusChip";
import { formatBdDate } from "@/lib/domain/format";
import {
  COVERAGE_STATUS_META,
  ITEM_CATEGORIES,
  type AreaCoverageSummary,
  type ConflictCheckResult,
  type DeliveryStatus,
  type ItemCategory,
  type UserRole,
} from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";
import {
  createDeliverySchema,
  type CreateDeliveryInput,
} from "@/lib/validation/delivery";

interface DeliveryFormProps {
  areas: AreaCoverageSummary[];
  role: UserRole;
  organizations?: Array<{ id: string; name: string }>;
  initialAreaId?: string;
}

interface SavedFeedback {
  deliveryId: string;
  area: AreaCoverageSummary | null;
}

export function DeliveryForm({
  areas,
  role,
  organizations = [],
  initialAreaId,
}: DeliveryFormProps) {
  const router = useRouter();
  const { locale, t, formatNumber, formatDigits } = useLanguage();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [areaId, setAreaId] = useState<string>(initialAreaId ?? "");
  const [preselectedAreaLabel, setPreselectedAreaLabel] = useState<string | null>(
    () => {
      if (!initialAreaId) return null;
      const match = areas.find((a) => a.areaId === initialAreaId);
      return match ? `${match.name} (${match.district})` : null;
    },
  );
  const [orgId, setOrgId] = useState<string>(organizations[0]?.id ?? "");
  const [itemCategory, setItemCategory] = useState<ItemCategory>("food");
  const [quantity, setQuantity] = useState<string>("100");
  const [householdsReached, setHouseholdsReached] = useState<string>("80");
  const [deliveryDate, setDeliveryDate] = useState<string>(todayIso);
  const [status, setStatus] = useState<DeliveryStatus>("planned");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<SavedFeedback | null>(
    null,
  );
  const [isChecking, setIsChecking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [pendingPayload, setPendingPayload] =
    useState<CreateDeliveryInput | null>(null);
  const [conflictResult, setConflictResult] =
    useState<ConflictCheckResult | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const selectedArea = areas.find((a) => a.areaId === areaId) ?? null;

  async function submitDelivery(payload: CreateDeliveryInput) {
    setIsSaving(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/deliveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as {
        error?: string;
        fieldErrors?: Record<string, string[]>;
        deliveryId?: string;
        area?: AreaCoverageSummary | null;
      };

      if (!response.ok || !body.deliveryId) {
        if (body.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, messages] of Object.entries(body.fieldErrors)) {
            if (messages[0]) mapped[key] = messages[0];
          }
          setFieldErrors(mapped);
        }
        setSubmitError(body.error ?? t.deliveries.failedSaveError);
        return;
      }

      setSavedFeedback({
        deliveryId: body.deliveryId,
        area: body.area ?? null,
      });
      setDialogOpen(false);
      setPendingPayload(null);
      setConflictResult(null);
      setFieldErrors({});
      router.refresh();
    } catch {
      setSubmitError(t.deliveries.networkSaveError);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSavedFeedback(null);
    setFieldErrors({});

    const parsed = createDeliverySchema.safeParse({
      areaId,
      itemCategory,
      quantity,
      householdsReached,
      deliveryDate,
      status,
      orgId: role === "admin" ? orgId || undefined : undefined,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setSubmitError(
        parsed.error.issues[0]?.message ?? t.deliveries.checkFieldsError,
      );
      return;
    }

    if (role === "admin" && !parsed.data.orgId) {
      setFieldErrors({ orgId: t.deliveries.orgRequiredError });
      setSubmitError(t.deliveries.orgSubmitError);
      return;
    }

    if (parsed.data.status === "planned") {
      setIsChecking(true);
      try {
        const conflictRes = await fetch("/api/deliveries/conflicts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ areaId: parsed.data.areaId }),
        });

        const conflictBody = (await conflictRes.json()) as
          | ConflictCheckResult
          | { error?: string };

        if (!conflictRes.ok) {
          setSubmitError(
            ("error" in conflictBody && conflictBody.error) ||
              t.deliveries.conflictVerifyError,
          );
          return;
        }

        const result = conflictBody as ConflictCheckResult;
        if (result.hasConflicts) {
          setPendingPayload(parsed.data);
          setConflictResult(result);
          setDialogOpen(true);
          return;
        }
      } catch {
        setSubmitError(t.deliveries.networkConflictError);
        return;
      } finally {
        setIsChecking(false);
      }
    }

    await submitDelivery(parsed.data);
  }

  const busy = isChecking || isSaving;

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator bg-surface-secondary/50 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Truck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-foreground">
                {t.deliveries.formTitle}
              </h2>
              <p className="text-xs text-muted">{t.deliveries.formSubtitle}</p>
            </div>
          </div>

          <Chip
            color={status === "planned" ? "warning" : "success"}
            size="sm"
            variant="soft"
          >
            <Chip.Label>
              {status === "planned"
                ? t.deliveries.badgePlanned
                : t.deliveries.badgeDelivered}
            </Chip.Label>
          </Chip>
        </div>

        <Form
          className="grid gap-5 p-4 sm:gap-6 sm:p-6 lg:grid-cols-12"
          onSubmit={handleFormSubmit}
        >
          {/* Left Column: Structured 2-Group Form Inputs */}
          <div className="flex flex-col gap-5 lg:col-span-8">
            {preselectedAreaLabel && !savedFeedback ? (
              <div className="flex items-center justify-between gap-2.5 rounded-xl border border-accent/35 bg-accent/[0.06] px-3.5 py-2.5 text-xs text-foreground">
                <span className="inline-flex min-w-0 items-center gap-2 font-medium">
                  <MapPin
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-accent"
                  />
                  <span className="truncate">
                    {formatMessage(
                      t.deliveries.preselectedBannerFormat,
                      { area: preselectedAreaLabel },
                      locale,
                    )}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Dismiss preselected notice"
                  onClick={() => setPreselectedAreaLabel(null)}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            ) : null}

            {submitError ? (
              <Alert status="danger" className="rounded-xl">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>{t.deliveries.cannotSaveTitle}</Alert.Title>
                  <Alert.Description>{submitError}</Alert.Description>
                </Alert.Content>
              </Alert>
            ) : null}

            {savedFeedback ? (
              <Alert status="success" className="rounded-xl">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>{t.deliveries.savedTitle}</Alert.Title>
                  <Alert.Description className="flex flex-wrap items-center gap-2">
                    <span>
                      {t.deliveries.savedEntryPrefix}
                      {savedFeedback.area
                        ? ` — ${savedFeedback.area.name} (${savedFeedback.area.district})`
                        : ""}
                      .
                    </span>
                    {savedFeedback.area ? (
                      <Chip
                        color={
                          COVERAGE_STATUS_META[savedFeedback.area.status]
                            .chipColor
                        }
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>
                          {t.common.status[savedFeedback.area.status]} (
                          {formatDigits(savedFeedback.area.coveragePct)}%)
                        </Chip.Label>
                      </Chip>
                    ) : null}
                  </Alert.Description>
                </Alert.Content>
              </Alert>
            ) : null}

            {/* Group 1: Destination & Dispatch Mode */}
            <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-surface-secondary/50 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                <MapPin aria-hidden="true" className="size-3.5" />
                <span>{t.deliveries.group1Title}</span>
              </div>

              {role === "admin" ? (
                <Select
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.orgId)}
                  name="orgId"
                  placeholder={t.deliveries.orgPlaceholder}
                  value={orgId || null}
                  variant="primary"
                  onChange={(key) => {
                    setOrgId(key ? String(key) : "");
                    setFieldErrors((prev) => ({ ...prev, orgId: "" }));
                  }}
                >
                  <Label>{t.deliveries.orgLabel}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {organizations.map((org) => (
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
                  {fieldErrors.orgId ? (
                    <FieldError>{fieldErrors.orgId}</FieldError>
                  ) : null}
                </Select>
              ) : null}

              <Select
                fullWidth
                isRequired
                isInvalid={Boolean(fieldErrors.areaId)}
                name="areaId"
                placeholder={t.deliveries.areaPlaceholder}
                value={areaId || null}
                variant="primary"
                onChange={(key) => {
                  setAreaId(key ? String(key) : "");
                  setPreselectedAreaLabel(null);
                  setFieldErrors((prev) => ({ ...prev, areaId: "" }));
                }}
              >
                <Label>{t.deliveries.areaLabel}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Description>{t.deliveries.areaDescription}</Description>
                <Select.Popover>
                  <ListBox>
                    {areas.map((area) => {
                      const meta = COVERAGE_STATUS_META[area.status];
                      const statusLabel = t.common.status[area.status];
                      return (
                        <ListBox.Item
                          key={area.areaId}
                          id={area.areaId}
                          textValue={`${area.name} (${area.district}) — ${statusLabel} ${formatDigits(area.coveragePct)}%`}
                        >
                          <div className="flex w-full items-center justify-between gap-3">
                            <div className="flex flex-col">
                              <span className="font-medium">{area.name}</span>
                              <span className="text-xs text-muted">
                                {area.upazila}, {area.district} ·{" "}
                                {formatMessage(
                                  t.mapPage.plannedCountFormat,
                                  { count: area.plannedCount },
                                  locale,
                                )}
                              </span>
                            </div>
                            <Chip
                              color={meta.chipColor}
                              size="sm"
                              variant="soft"
                            >
                              <Chip.Label>
                                {statusLabel} ({formatDigits(area.coveragePct)}
                                %)
                              </Chip.Label>
                            </Chip>
                          </div>
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      );
                    })}
                  </ListBox>
                </Select.Popover>
                {fieldErrors.areaId ? (
                  <FieldError>{fieldErrors.areaId}</FieldError>
                ) : null}
              </Select>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-foreground">
                  {t.deliveries.statusHeading}
                </span>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={status === "planned"}
                    onClick={() => setStatus("planned")}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      status === "planned"
                        ? "border-accent bg-surface ring-1 ring-accent/25 shadow-2xs"
                        : "border-border/80 bg-surface/60 hover:border-accent/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        status === "planned"
                          ? "bg-warning/15 text-warning"
                          : "bg-surface-secondary text-muted"
                      }`}
                    >
                      <Clock aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {t.deliveries.statusPlannedTitle}
                      </span>
                      <span className="text-xs text-muted">
                        {t.deliveries.statusPlannedDesc}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={status === "delivered"}
                    onClick={() => setStatus("delivered")}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      status === "delivered"
                        ? "border-accent bg-surface ring-1 ring-accent/25 shadow-2xs"
                        : "border-border/80 bg-surface/60 hover:border-accent/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        status === "delivered"
                          ? "bg-success/15 text-success"
                          : "bg-surface-secondary text-muted"
                      }`}
                    >
                      <CheckCircle2 aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {t.deliveries.statusDeliveredTitle}
                      </span>
                      <span className="text-xs text-muted">
                        {t.deliveries.statusDeliveredDesc}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Group 2: Supplies & Schedule */}
            <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-surface-secondary/50 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                <Package aria-hidden="true" className="size-3.5" />
                <span>{t.deliveries.group2Title}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.itemCategory)}
                  name="itemCategory"
                  value={itemCategory}
                  variant="primary"
                  onChange={(key) => {
                    if (key) setItemCategory(String(key) as ItemCategory);
                  }}
                >
                  <Label>{t.deliveries.categoryLabel}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {ITEM_CATEGORIES.map((category) => (
                        <ListBox.Item
                          key={category}
                          id={category}
                          textValue={t.common.categories[category]}
                        >
                          {t.common.categories[category]}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                  {fieldErrors.itemCategory ? (
                    <FieldError>{fieldErrors.itemCategory}</FieldError>
                  ) : null}
                </Select>

                <TextField
                  isRequired
                  isInvalid={Boolean(fieldErrors.deliveryDate)}
                  name="deliveryDate"
                  type="date"
                  value={deliveryDate}
                  variant="primary"
                  onChange={(val) => {
                    setDeliveryDate(val);
                    setFieldErrors((prev) => ({ ...prev, deliveryDate: "" }));
                  }}
                >
                  <Label>{t.deliveries.deliveryDateLabel}</Label>
                  <Input />
                  {fieldErrors.deliveryDate ? (
                    <FieldError>{fieldErrors.deliveryDate}</FieldError>
                  ) : null}
                </TextField>

                <TextField
                  isRequired
                  isInvalid={Boolean(fieldErrors.quantity)}
                  name="quantity"
                  type="number"
                  value={quantity}
                  variant="primary"
                  onChange={(val) => {
                    setQuantity(val);
                    setFieldErrors((prev) => ({ ...prev, quantity: "" }));
                  }}
                >
                  <Label>{t.deliveries.quantityLabel}</Label>
                  <Input min={1} placeholder="100" step={1} />
                  {fieldErrors.quantity ? (
                    <FieldError>{fieldErrors.quantity}</FieldError>
                  ) : null}
                </TextField>

                <TextField
                  isRequired
                  isInvalid={Boolean(fieldErrors.householdsReached)}
                  name="householdsReached"
                  type="number"
                  value={householdsReached}
                  variant="primary"
                  onChange={(val) => {
                    setHouseholdsReached(val);
                    setFieldErrors((prev) => ({
                      ...prev,
                      householdsReached: "",
                    }));
                  }}
                >
                  <Label>{t.deliveries.householdsLabel}</Label>
                  <Input min={0} placeholder="80" step={1} />
                  {fieldErrors.householdsReached ? (
                    <FieldError>{fieldErrors.householdsReached}</FieldError>
                  ) : null}
                </TextField>
              </div>
            </div>
          </div>

          {/* Right Column: Live Area Preview & Dispatch Summary */}
          <aside className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-surface-secondary/40 p-4 sm:p-5 lg:col-span-4">
            <div className="flex flex-col gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                  {t.deliveries.previewEyebrow}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-foreground">
                  {t.deliveries.previewTitle}
                </h3>
              </div>

              {selectedArea ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-2xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-foreground">
                        {selectedArea.name}
                      </p>
                      <p className="text-xs text-muted">
                        {selectedArea.upazila}, {selectedArea.district}
                      </p>
                    </div>
                    <StatusChip
                      pct={selectedArea.coveragePct}
                      status={selectedArea.status}
                    />
                  </div>

                  <Meter
                    aria-label={`${selectedArea.name} coverage`}
                    color={COVERAGE_STATUS_META[selectedArea.status].chipColor}
                    size="sm"
                    value={selectedArea.coveragePct}
                  >
                    <Meter.Track>
                      <Meter.Fill />
                    </Meter.Track>
                  </Meter>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted tabular-nums">
                    <span>
                      {formatNumber(selectedArea.householdsReached)} /{" "}
                      {formatNumber(selectedArea.affectedHouseholds)}{" "}
                      {t.common.householdsShort}
                    </span>
                    <span>
                      {formatMessage(
                        t.mapPage.plannedCountFormat,
                        { count: selectedArea.plannedCount },
                        locale,
                      )}
                    </span>
                  </div>

                  {status === "planned" &&
                  (selectedArea.status === "covered" ||
                    selectedArea.plannedCount > 0) ? (
                    <div className="flex items-start gap-2 rounded-xl border border-warning/35 bg-warning/[0.06] p-2.5 text-xs text-foreground">
                      <AlertTriangle
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-warning"
                      />
                      <span className="leading-relaxed">
                        {selectedArea.status === "covered"
                          ? t.deliveries.previewAlreadyCovered
                          : formatMessage(
                              t.deliveries.previewPlannedActiveFormat,
                              { count: selectedArea.plannedCount },
                              locale,
                            )}{" "}
                        {t.deliveries.previewOverlapRuns}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-8 text-center">
                  <MapPin aria-hidden="true" className="size-5 text-accent" />
                  <p className="text-xs leading-relaxed text-muted">
                    {t.deliveries.previewEmptyHint}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-separator/80 pt-4 text-xs">
                <span className="font-semibold text-foreground">
                  {t.deliveries.summaryTitle}
                </span>
                <div className="flex justify-between gap-2 text-muted">
                  <span>{t.deliveries.summarySupply}</span>
                  <span className="font-medium text-foreground">
                    {t.common.categories[itemCategory]}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-muted tabular-nums">
                  <span>{t.deliveries.summaryQuantity}</span>
                  <span className="font-medium text-foreground">
                    {formatMessage(
                      t.deliveries.summaryUnitsFormat,
                      { count: Number(quantity || 0) },
                      locale,
                    )}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-muted tabular-nums">
                  <span>{t.deliveries.summaryTargetReach}</span>
                  <span className="font-medium text-foreground">
                    {formatMessage(
                      t.deliveries.summaryHouseholdsFormat,
                      { count: Number(householdsReached || 0) },
                      locale,
                    )}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-muted tabular-nums">
                  <span>{t.deliveries.summaryDate}</span>
                  <span className="font-medium text-foreground">
                    {deliveryDate
                      ? formatBdDate(deliveryDate, locale)
                      : t.deliveries.summaryNotSet}
                  </span>
                </div>
              </div>
            </div>

            <Button
              fullWidth
              isDisabled={areas.length === 0}
              isPending={busy}
              size="lg"
              type="submit"
              variant="primary"
            >
              {({ isPending }) => (
                <>
                  {isPending ? <Spinner color="current" size="sm" /> : null}
                  {isChecking
                    ? t.deliveries.checkingOverlapBtn
                    : isSaving
                      ? t.deliveries.savingBtn
                      : status === "planned"
                        ? t.deliveries.submitPlannedBtn
                        : t.deliveries.submitDeliveredBtn}
                </>
              )}
            </Button>
          </aside>
        </Form>
      </section>

      <ConflictDialog
        conflict={conflictResult}
        isOpen={dialogOpen}
        isSubmitting={isSaving}
        onCancel={() => {
          setDialogOpen(false);
          setPendingPayload(null);
        }}
        onContinueAnyway={() => {
          if (pendingPayload) {
            void submitDelivery(pendingPayload);
          }
        }}
      />
    </>
  );
}
