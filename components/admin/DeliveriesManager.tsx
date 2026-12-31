"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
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
import { Download, Plus, Search, Truck } from "lucide-react";
import {
  deleteDeliveryAdminAction,
  updateDeliveryAdminAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import { buildDeliveriesCsv, downloadCsvFile } from "@/lib/domain/csv";
import { formatBdDate } from "@/lib/domain/format";
import {
  DELIVERY_STATUSES,
  ITEM_CATEGORIES,
  ITEM_CATEGORY_LABELS,
  type AreaRecord,
  type DeliveryListItem,
  type DeliveryStatus,
  type ItemCategory,
  type OrganizationRecord,
} from "@/lib/domain/types";
import { adminDeliveryUpdateSchema } from "@/lib/validation/admin";

interface DeliveriesManagerProps {
  deliveries: DeliveryListItem[];
  areas: AreaRecord[];
  organizations: OrganizationRecord[];
}

export function DeliveriesManager({
  deliveries,
  areas,
  organizations,
}: DeliveriesManagerProps) {
  const router = useRouter();
  const { locale } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryListItem | null>(null);
  const [areaId, setAreaId] = useState("");
  const [orgId, setOrgId] = useState("");
  const [itemCategory, setItemCategory] = useState<ItemCategory>("food");
  const [quantity, setQuantity] = useState("100");
  const [householdsReached, setHouseholdsReached] = useState("80");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [status, setStatus] = useState<DeliveryStatus>("planned");

  const [searchQuery, setSearchQuery] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [modalError, setModalError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DeliveryListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredDeliveries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return deliveries;
    return deliveries.filter(
      (d) =>
        d.areaName.toLowerCase().includes(query) ||
        d.district.toLowerCase().includes(query) ||
        d.orgName.toLowerCase().includes(query) ||
        ITEM_CATEGORY_LABELS[d.itemCategory].toLowerCase().includes(query) ||
        d.status.toLowerCase().includes(query) ||
        d.deliveryDate.toLowerCase().includes(query) ||
        formatBdDate(d.deliveryDate, locale).toLowerCase().includes(query),
    );
  }, [deliveries, locale, searchQuery]);

  function startEdit(item: DeliveryListItem) {
    setEditing(item);
    setAreaId(item.areaId);
    setOrgId(item.orgId);
    setItemCategory(item.itemCategory);
    setQuantity(String(item.quantity));
    setHouseholdsReached(String(item.householdsReached));
    setDeliveryDate(item.deliveryDate);
    setStatus(item.status);
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setModalError(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    const parsed = adminDeliveryUpdateSchema.safeParse({
      id: editing.id,
      areaId,
      orgId,
      itemCategory,
      quantity,
      householdsReached,
      deliveryDate,
      status,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setModalError(
        parsed.error.issues[0]?.message ?? "Invalid delivery edit.",
      );
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateDeliveryAdminAction(parsed.data);
      if (!res.ok) {
        setModalError(res.error);
        return;
      }
      const nextArea = areas.find((a) => a.id === areaId)?.name ?? editing.areaName;
      setSuccessMsg(`Updated delivery for ${nextArea}.`);
      setIsModalOpen(false);
      setEditing(null);
      router.refresh();
    } catch {
      setModalError("Failed updating delivery.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await deleteDeliveryAdminAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg(`Deleted delivery in ${deleteTarget.areaName}.`);
      if (editing?.id === deleteTarget.id) {
        setEditing(null);
        setIsModalOpen(false);
      }
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Failed deleting delivery.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Delivery update failed</Alert.Title>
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

      <Card variant="default">
        <Card.Header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Card.Title className="font-display text-lg font-bold">
              All Deliveries ({deliveries.length})
            </Card.Title>
            <Card.Description>
              Reassign areas or agencies, adjust quantities and households, or
              moderate entries across the ledger.
            </Card.Description>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <TextField
              aria-label="Search deliveries"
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
                  placeholder="Search area, agency, item..."
                />
              </div>
            </TextField>

            <Button
              className="w-full justify-center sm:w-auto"
              isDisabled={filteredDeliveries.length === 0}
              variant="secondary"
              onPress={() => {
                const csv = buildDeliveriesCsv(filteredDeliveries, locale);
                const today = new Date().toISOString().slice(0, 10);
                downloadCsvFile(`relieflink-all-deliveries-${today}.csv`, csv);
              }}
            >
              <Download aria-hidden="true" className="size-4 text-accent" />
              <span>Export CSV</span>
            </Button>

            <NextLink
              href="/deliveries"
              className={`${buttonVariants({ variant: "primary" })} inline-flex w-full items-center justify-center gap-1.5 sm:w-auto`}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Log Delivery</span>
            </NextLink>
          </div>
        </Card.Header>

        <Card.Content>
          {deliveries.length === 0 ? (
            <EmptyState
              action={
                <NextLink
                  href="/deliveries"
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Log first delivery
                </NextLink>
              }
              description="Deliveries logged by organizations will appear here."
              title="No deliveries recorded"
            />
          ) : filteredDeliveries.length === 0 ? (
            <EmptyState
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onPress={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              }
              description="No delivery entries match your search query."
              title="No matching deliveries"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content
                  aria-label="All deliveries"
                  className="min-w-[780px]"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>Area</Table.Column>
                    <Table.Column>Organization</Table.Column>
                    <Table.Column>Item</Table.Column>
                    <Table.Column>Qty</Table.Column>
                    <Table.Column>Households</Table.Column>
                    <Table.Column>Date</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredDeliveries.map((d) => (
                      <Table.Row key={d.id}>
                        <Table.Cell className="font-semibold text-foreground">
                          {d.areaName}
                        </Table.Cell>
                        <Table.Cell>{d.orgName}</Table.Cell>
                        <Table.Cell>
                          {ITEM_CATEGORY_LABELS[d.itemCategory]}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {d.quantity.toLocaleString()}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {d.householdsReached.toLocaleString()}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {formatBdDate(d.deliveryDate, locale)}
                        </Table.Cell>
                        <Table.Cell>
                          <Chip
                            color={
                              d.status === "delivered" ? "success" : "warning"
                            }
                            size="sm"
                            variant="soft"
                          >
                            <Chip.Label className="capitalize">
                              {d.status}
                            </Chip.Label>
                          </Chip>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={() => startEdit(d)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger-soft"
                              onPress={() => setDeleteTarget(d)}
                            >
                              Delete
                            </Button>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          )}
        </Card.Content>
      </Card>

      <Modal.Backdrop
        isDismissable={!isSaving}
        isOpen={isModalOpen}
        variant="blur"
        onOpenChange={(open) => {
          if (!isSaving) setIsModalOpen(open);
        }}
      >
        <Modal.Container placement="center" scroll="outside">
          <Modal.Dialog className="mx-3 w-[calc(100%-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:mx-0 sm:w-[580px] sm:max-w-[580px]">
            <Modal.CloseTrigger />
            <Modal.Header className="mb-5 flex flex-row items-center gap-3.5 border-b border-separator pb-4 pe-9">
              <Modal.Icon className="size-10 shrink-0 rounded-xl bg-accent/10 text-accent">
                <Truck aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <div className="flex min-w-0 flex-col gap-0.5">
                <Modal.Heading className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
                  Edit Delivery{editing ? ` — ${editing.areaName}` : ""}
                </Modal.Heading>
                <p className="text-xs text-muted">
                  Reassign area or agency and adjust quantities, reach, or
                  delivery status.
                </p>
              </div>
            </Modal.Header>

            <Form onSubmit={handleSave}>
              <Modal.Body className="flex flex-col gap-4">
                {modalError ? (
                  <Alert status="danger" className="rounded-xl">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Check delivery details</Alert.Title>
                      <Alert.Description>{modalError}</Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.areaId)}
                    name="areaId"
                    value={areaId || null}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setAreaId(String(k));
                      setFieldErrors((p) => ({ ...p, areaId: "" }));
                    }}
                  >
                    <Label>Target Area</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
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
                    {fieldErrors.areaId ? (
                      <FieldError>{fieldErrors.areaId}</FieldError>
                    ) : null}
                  </Select>

                  <Select
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.orgId)}
                    name="orgId"
                    value={orgId || null}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setOrgId(String(k));
                      setFieldErrors((p) => ({ ...p, orgId: "" }));
                    }}
                  >
                    <Label>Organization</Label>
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
                    {fieldErrors.orgId ? (
                      <FieldError>{fieldErrors.orgId}</FieldError>
                    ) : null}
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

                  <Select
                    fullWidth
                    name="status"
                    value={status}
                    variant="primary"
                    onChange={(k) => {
                      if (k) setStatus(String(k) as DeliveryStatus);
                    }}
                  >
                    <Label>Status</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {DELIVERY_STATUSES.map((s) => (
                          <ListBox.Item key={s} id={s} textValue={s}>
                            <span className="capitalize">{s}</span>
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.quantity)}
                    name="quantity"
                    type="number"
                    value={quantity}
                    variant="primary"
                    onChange={(v) => {
                      setQuantity(v);
                      setFieldErrors((p) => ({ ...p, quantity: "" }));
                    }}
                  >
                    <Label>Quantity (units)</Label>
                    <Input min={1} step={1} />
                    {fieldErrors.quantity ? (
                      <FieldError>{fieldErrors.quantity}</FieldError>
                    ) : null}
                  </TextField>

                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.householdsReached)}
                    name="householdsReached"
                    type="number"
                    value={householdsReached}
                    variant="primary"
                    onChange={(v) => {
                      setHouseholdsReached(v);
                      setFieldErrors((p) => ({ ...p, householdsReached: "" }));
                    }}
                  >
                    <Label>Households Reached</Label>
                    <Input min={0} step={1} />
                    {fieldErrors.householdsReached ? (
                      <FieldError>{fieldErrors.householdsReached}</FieldError>
                    ) : null}
                  </TextField>
                </div>

                <TextField
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.deliveryDate)}
                  name="deliveryDate"
                  type="date"
                  value={deliveryDate}
                  variant="primary"
                  onChange={(v) => {
                    setDeliveryDate(v);
                    setFieldErrors((p) => ({ ...p, deliveryDate: "" }));
                  }}
                >
                  <Label>Delivery Date</Label>
                  <Input />
                  {fieldErrors.deliveryDate ? (
                    <FieldError>{fieldErrors.deliveryDate}</FieldError>
                  ) : null}
                </TextField>
              </Modal.Body>

              <Modal.Footer className="mt-6 flex flex-col-reverse gap-2 border-t border-separator pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
                <Button
                  className="w-full sm:w-auto"
                  isDisabled={isSaving}
                  variant="secondary"
                  onPress={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="w-full sm:w-auto"
                  isPending={isSaving}
                  type="submit"
                  variant="primary"
                >
                  {({ isPending }) => (
                    <>
                      {isPending ? <Spinner color="current" size="sm" /> : null}
                      {isPending ? "Saving..." : "Save changes"}
                    </>
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <ConfirmDeleteDialog
        description={`Delete delivery by "${deleteTarget?.orgName ?? ""}" in ${deleteTarget?.areaName ?? ""}?`}
        isDeleting={isDeleting}
        isOpen={Boolean(deleteTarget)}
        title="Delete delivery record?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
