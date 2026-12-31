"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Chip,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  Spinner,
  TextField,
} from "@heroui/react";
import {
  HandHelping,
  MapPin,
  Package,
  PackagePlus,
  Repeat,
} from "lucide-react";
import { createExchangePostAction } from "@/actions/exchange";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  ITEM_CATEGORIES,
  type AreaCoverageSummary,
  type ItemCategory,
  type PostType,
  type UserRole,
} from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";
import { createExchangePostSchema } from "@/lib/validation/exchange";

interface PostFormProps {
  areas: AreaCoverageSummary[];
  role: UserRole;
  organizations?: Array<{ id: string; name: string }>;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onPublished?: (message: string) => void;
}

const QUANTITY_PRESETS = [50, 100, 250, 500] as const;

export function PostForm({
  areas,
  role,
  organizations = [],
  isOpen,
  onOpenChange,
  onPublished,
}: PostFormProps) {
  const router = useRouter();
  const { locale, t, formatNumber } = useLanguage();

  const [type, setType] = useState<PostType>("offer");
  const [itemCategory, setItemCategory] = useState<ItemCategory>("water");
  const [quantity, setQuantity] = useState<string>("100");
  const [areaId, setAreaId] = useState<string>("");
  const [orgId, setOrgId] = useState<string>(organizations[0]?.id ?? "");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedArea = areas.find((area) => area.areaId === areaId) ?? null;
  const numericQty = Number(quantity || 0);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const parsed = createExchangePostSchema.safeParse({
      type,
      itemCategory,
      quantity,
      areaId: areaId || null,
      orgId: role === "admin" ? orgId || undefined : undefined,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setErrorMsg(
        parsed.error.issues[0]?.message ?? t.deliveries.checkFieldsError,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createExchangePostAction(parsed.data);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      const successText =
        type === "offer"
          ? t.exchange.offerPublishedMsg
          : t.exchange.requestPublishedMsg;
      setQuantity("100");
      setAreaId("");
      setFieldErrors({});
      setErrorMsg(null);
      onOpenChange(false);
      onPublished?.(successText);
      router.refresh();
    } catch {
      setErrorMsg(t.exchange.unablePostError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal.Backdrop
      isDismissable={!isSubmitting}
      isOpen={isOpen}
      variant="blur"
      onOpenChange={(open) => {
        if (!isSubmitting) {
          if (open) {
            setErrorMsg(null);
            setFieldErrors({});
          }
          onOpenChange(open);
        }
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
                {t.exchange.formTitle}
              </Modal.Heading>
              <p className="text-xs text-muted">{t.exchange.formDesc}</p>
            </div>
          </Modal.Header>

          <Form onSubmit={handleSubmit}>
            <Modal.Body className="flex flex-col gap-4">
              {errorMsg ? (
                <Alert status="danger" className="rounded-xl">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Title>{t.exchange.postErrorTitle}</Alert.Title>
                    <Alert.Description>{errorMsg}</Alert.Description>
                  </Alert.Content>
                </Alert>
              ) : null}

              {/* 2-Card Visual Post Type Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-foreground">
                  {t.exchange.postTypeLabel}
                </span>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={type === "offer"}
                    onClick={() => setType("offer")}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      type === "offer"
                        ? "border-accent bg-accent/[0.04] ring-1 ring-accent/25 shadow-2xs"
                        : "border-border/80 bg-surface hover:border-accent/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        type === "offer"
                          ? "bg-accent/15 text-accent"
                          : "bg-surface-secondary text-muted"
                      }`}
                    >
                      <PackagePlus aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {t.exchange.offerOption}
                      </span>
                      <span className="text-xs text-muted">
                        {t.exchange.offerCardDesc}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={type === "request"}
                    onClick={() => setType("request")}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      type === "request"
                        ? "border-warning bg-warning/[0.05] ring-1 ring-warning/30 shadow-2xs"
                        : "border-border/80 bg-surface hover:border-warning/50"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        type === "request"
                          ? "bg-warning/15 text-warning"
                          : "bg-surface-secondary text-muted"
                      }`}
                    >
                      <HandHelping aria-hidden="true" className="size-4" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {t.exchange.requestOption}
                      </span>
                      <span className="text-xs text-muted">
                        {t.exchange.requestCardDesc}
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid items-start gap-4 sm:grid-cols-2">
                <Select
                  fullWidth
                  isRequired
                  name="itemCategory"
                  value={itemCategory}
                  variant="primary"
                  onChange={(key) => {
                    if (key) setItemCategory(String(key) as ItemCategory);
                  }}
                >
                  <Label>{t.exchange.categoryLabel}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {ITEM_CATEGORIES.map((cat) => (
                        <ListBox.Item
                          key={cat}
                          id={cat}
                          textValue={t.common.categories[cat]}
                        >
                          {t.common.categories[cat]}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>

                <TextField
                  fullWidth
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
                  <Label>{t.exchange.quantityLabel}</Label>
                  <Input min={1} placeholder="100" step={1} />
                  {fieldErrors.quantity ? (
                    <FieldError>{fieldErrors.quantity}</FieldError>
                  ) : null}
                </TextField>
              </div>

              {/* 1-Tap Quantity Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-muted">
                  {t.exchange.quantityPresetsLabel}:
                </span>
                {QUANTITY_PRESETS.map((preset) => {
                  const active = quantity === String(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setQuantity(String(preset));
                        setFieldErrors((prev) => ({ ...prev, quantity: "" }));
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface-secondary text-muted hover:border-accent/40 hover:text-foreground"
                      }`}
                    >
                      {formatNumber(preset)}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid items-start gap-4 ${
                  role === "admin" ? "sm:grid-cols-2" : "grid-cols-1"
                }`}
              >
                <Select
                  fullWidth
                  name="areaId"
                  placeholder={t.exchange.optionalAreaPlaceholder}
                  value={areaId || "none"}
                  variant="primary"
                  onChange={(key) => {
                    const str = key ? String(key) : "";
                    setAreaId(str === "none" ? "" : str);
                  }}
                >
                  <Label>{t.exchange.targetAreaLabel}</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item
                        id="none"
                        textValue={t.exchange.anyDistrictOption}
                      >
                        {t.exchange.anyDistrictOption}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      {areas.map((area) => (
                        <ListBox.Item
                          key={area.areaId}
                          id={area.areaId}
                          textValue={`${area.name} (${area.district})`}
                        >
                          {area.name} ({area.district})
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>

                {role === "admin" ? (
                  <Select
                    fullWidth
                    isRequired
                    name="orgId"
                    value={orgId || null}
                    variant="primary"
                    onChange={(key) => setOrgId(key ? String(key) : "")}
                  >
                    <Label>{t.exchange.postingOrgLabel}</Label>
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
                  </Select>
                ) : null}
              </div>

              {/* Compact Board Preview */}
              <div className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-surface-secondary/50 p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">
                    {t.exchange.previewLabel}
                  </span>
                  <Chip
                    color={type === "offer" ? "accent" : "warning"}
                    size="sm"
                    variant="soft"
                  >
                    <Chip.Label>
                      {type === "offer"
                        ? t.exchange.typeOffer
                        : t.exchange.typeRequest}
                    </Chip.Label>
                  </Chip>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
                    <Package
                      aria-hidden="true"
                      className="size-4 text-accent"
                    />
                    {formatMessage(
                      t.exchange.cardTitleFormat,
                      {
                        category: t.common.categories[itemCategory],
                        qty: Number.isFinite(numericQty) ? numericQty : 0,
                      },
                      locale,
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted">
                    <MapPin
                      aria-hidden="true"
                      className="size-3.5 text-accent"
                    />
                    {selectedArea
                      ? `${selectedArea.name} (${selectedArea.district})`
                      : t.exchange.anyDistrictSuffix}
                  </span>
                </div>
              </div>
            </Modal.Body>

            <Modal.Footer className="mt-6 flex flex-col-reverse gap-2 border-t border-separator pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
              <Button
                className="w-full sm:w-auto"
                isDisabled={isSubmitting}
                variant="secondary"
                onPress={() => onOpenChange(false)}
              >
                {t.common.cancel}
              </Button>
              <Button
                className="w-full sm:w-auto"
                isPending={isSubmitting}
                type="submit"
                variant="primary"
              >
                {({ isPending }) => (
                  <>
                    {isPending ? <Spinner color="current" size="sm" /> : null}
                    {isPending ? t.exchange.submittingBtn : t.exchange.submitBtn}
                  </>
                )}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
