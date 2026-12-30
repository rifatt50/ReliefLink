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
import { Plus, Repeat, Search } from "lucide-react";
import {
  deleteExchangePostAdminAction,
  updateAppSettingsAction,
  updateExchangePostAdminAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { EmptyState } from "@/components/states/EmptyState";
import {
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

export function ExchangeManager({
  posts,
  settings,
  areas,
  organizations,
}: ExchangeManagerProps) {
  const router = useRouter();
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

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return posts;
    return posts.filter(
      (p) =>
        p.orgName.toLowerCase().includes(query) ||
        (p.areaName ?? "any").toLowerCase().includes(query) ||
        ITEM_CATEGORY_LABELS[p.itemCategory].toLowerCase().includes(query) ||
        p.type.toLowerCase().includes(query) ||
        p.status.toLowerCase().includes(query),
    );
  }, [posts, searchQuery]);

  const claimableOrgs = useMemo(
    () => organizations.filter((o) => o.id !== orgId),
    [orgId, organizations],
  );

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
      setSuccessMsg("Updated coverage window and threshold settings.");
      router.refresh();
    } catch {
      setErrorMsg("Failed updating settings.");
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

      <Card variant="secondary">
        <Card.Header>
          <Card.Title className="font-display text-lg font-bold">
            Coverage Rules (app_settings)
          </Card.Title>
          <Card.Description>
            Adjust the active rolling window and threshold percentage used to
            classify zones as Partial vs Covered.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <Form
            className="grid gap-4 sm:grid-cols-3 sm:items-end"
            onSubmit={handleSaveSettings}
          >
            <TextField
              isRequired
              isInvalid={Boolean(settingsErrors.coverageWindowDays)}
              name="coverageWindowDays"
              type="number"
              value={windowDays}
              variant="primary"
              onChange={(v) => {
                setWindowDays(v);
                setSettingsErrors((p) => ({ ...p, coverageWindowDays: "" }));
              }}
            >
              <Label>Coverage Window (Days)</Label>
              <Input max={90} min={1} step={1} />
              {settingsErrors.coverageWindowDays ? (
                <FieldError>{settingsErrors.coverageWindowDays}</FieldError>
              ) : null}
            </TextField>

            <TextField
              isRequired
              isInvalid={Boolean(settingsErrors.coveredThresholdPct)}
              name="coveredThresholdPct"
              type="number"
              value={thresholdPct}
              variant="primary"
              onChange={(v) => {
                setThresholdPct(v);
                setSettingsErrors((p) => ({ ...p, coveredThresholdPct: "" }));
              }}
            >
              <Label>Covered Threshold (%)</Label>
              <Input max={100} min={1} step={1} />
              {settingsErrors.coveredThresholdPct ? (
                <FieldError>{settingsErrors.coveredThresholdPct}</FieldError>
              ) : null}
            </TextField>

            <div>
              <Button
                fullWidth
                isPending={isSavingSettings}
                type="submit"
                variant="primary"
              >
                {({ isPending }) => (
                  <>
                    {isPending ? <Spinner color="current" size="sm" /> : null}
                    {isPending ? "Saving..." : "Save coverage rules"}
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Card.Content>
      </Card>

      <Card variant="default">
        <Card.Header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                  placeholder="Search org, item, status..."
                />
              </div>
            </TextField>

            <NextLink
              href="/exchange"
              className={`${buttonVariants({ variant: "secondary" })} inline-flex w-full items-center justify-center gap-1.5 sm:w-auto`}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>New Post</span>
            </NextLink>
          </div>
        </Card.Header>

        <Card.Content>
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
                  onPress={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              }
              description="No exchange posts match your search query."
              title="No matching posts"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content
                  aria-label="Exchange posts"
                  className="min-w-[740px]"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>Type</Table.Column>
                    <Table.Column>Organization</Table.Column>
                    <Table.Column>Item &amp; Qty</Table.Column>
                    <Table.Column>Area</Table.Column>
                    <Table.Column>Status</Table.Column>
                    <Table.Column>Claimed By</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredPosts.map((p) => (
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
                          {p.orgName}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {ITEM_CATEGORY_LABELS[p.itemCategory]} (
                          {p.quantity.toLocaleString()})
                        </Table.Cell>
                        <Table.Cell>{p.areaName ?? "Any"}</Table.Cell>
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
                    ))}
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
