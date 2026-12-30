"use client";

import { useMemo, useState } from "react";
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
  Modal,
  Spinner,
  Table,
  TextField,
} from "@heroui/react";
import { Building2, Plus, Search } from "lucide-react";
import {
  createOrganizationAction,
  deleteOrganizationAction,
  updateOrganizationAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { EmptyState } from "@/components/states/EmptyState";
import { getOrganizationAvatarUrl } from "@/lib/domain/avatars";
import { getAvatarColor, getInitials } from "@/lib/domain/format";
import type { OrganizationRecord } from "@/lib/domain/types";
import { organizationSchema } from "@/lib/validation/admin";

interface OrganizationsManagerProps {
  organizations: OrganizationRecord[];
}

const ORG_TYPE_PRESETS = [
  "NGO",
  "Volunteer Group",
  "Student Club",
  "Local Government",
] as const;

export function OrganizationsManager({
  organizations,
}: OrganizationsManagerProps) {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("NGO");

  const [searchQuery, setSearchQuery] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [modalError, setModalError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<OrganizationRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredOrgs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return organizations;
    return organizations.filter(
      (org) =>
        org.name.toLowerCase().includes(query) ||
        org.type.toLowerCase().includes(query),
    );
  }, [organizations, searchQuery]);

  function openAddModal() {
    setEditingId(null);
    setName("");
    setType("NGO");
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  function startEdit(org: OrganizationRecord) {
    setEditingId(org.id);
    setName(org.name);
    setType(org.type);
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setModalError(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    const parsed = organizationSchema.safeParse({ name, type });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setModalError(parsed.error.issues[0]?.message ?? "Invalid organization.");
      return;
    }

    setIsSaving(true);
    try {
      const res = editingId
        ? await updateOrganizationAction(editingId, parsed.data)
        : await createOrganizationAction(parsed.data);

      if (!res.ok) {
        setModalError(res.error);
        return;
      }

      setSuccessMsg(
        editingId
          ? `Updated "${parsed.data.name}".`
          : `Added "${parsed.data.name}".`,
      );
      setIsModalOpen(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setModalError("Failed to save organization.");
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
      const res = await deleteOrganizationAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Failed to delete organization.");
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
            <Alert.Title>Organization action failed</Alert.Title>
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
              Partner Organizations ({organizations.length})
            </Card.Title>
            <Card.Description>
              Relief groups, student societies, and NGOs participating on the
              shared ledger.
            </Card.Description>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <TextField
              aria-label="Search organizations"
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
                <Input className="ps-8" placeholder="Search name or type..." />
              </div>
            </TextField>

            <Button
              className="w-full justify-center sm:w-auto"
              variant="primary"
              onPress={openAddModal}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Add Organization</span>
            </Button>
          </div>
        </Card.Header>

        <Card.Content>
          {organizations.length === 0 ? (
            <EmptyState
              action={
                <Button size="sm" variant="primary" onPress={openAddModal}>
                  <Plus aria-hidden="true" className="size-4" />
                  Add partner organization
                </Button>
              }
              description="Register partner organizations to assign coordinators and track deliveries."
              title="No organizations registered"
            />
          ) : filteredOrgs.length === 0 ? (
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
              description="No organizations match your search query."
              title="No matching organizations"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content
                  aria-label="Organizations"
                  className="min-w-[540px]"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>Organization</Table.Column>
                    <Table.Column>Type</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredOrgs.map((org, idx) => (
                      <Table.Row key={org.id}>
                        <Table.Cell className="font-semibold text-foreground">
                          <div className="flex items-center gap-2.5">
                            <Avatar color={getAvatarColor(idx)} size="sm">
                              <Avatar.Image
                                alt={org.name}
                                src={getOrganizationAvatarUrl(org.id, org.name)}
                              />
                              <Avatar.Fallback>
                                {getInitials(org.name)}
                              </Avatar.Fallback>
                            </Avatar>
                            <span>{org.name}</span>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <Chip color="default" size="sm" variant="soft">
                            <Chip.Label>{org.type}</Chip.Label>
                          </Chip>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={() => startEdit(org)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger-soft"
                              onPress={() => setDeleteTarget(org)}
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
          <Modal.Dialog className="mx-3 w-[calc(100%-1.5rem)] max-w-[calc(100vw-1.5rem)] sm:mx-0 sm:w-[480px] sm:max-w-[480px]">
            <Modal.CloseTrigger />
            <Modal.Header className="mb-5 flex flex-row items-center gap-3.5 border-b border-separator pb-4 pe-9">
              <Modal.Icon className="size-10 shrink-0 rounded-xl bg-accent/10 text-accent">
                <Building2 aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <div className="flex min-w-0 flex-col gap-0.5">
                <Modal.Heading className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
                  {editingId ? "Edit Organization" : "Add Partner Organization"}
                </Modal.Heading>
                <p className="text-xs text-muted">
                  {editingId
                    ? "Update partner agency name or classification."
                    : "Register a relief agency to coordinate deliveries and exchange supplies."}
                </p>
              </div>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
              <Modal.Body className="flex flex-col gap-4">
                {modalError ? (
                  <Alert status="danger" className="rounded-xl">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Check organization details</Alert.Title>
                      <Alert.Description>{modalError}</Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                <TextField
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.name)}
                  name="name"
                  value={name}
                  variant="primary"
                  onChange={(v) => {
                    setName(v);
                    setFieldErrors((p) => ({ ...p, name: "" }));
                  }}
                >
                  <Label>Organization Name</Label>
                  <Input placeholder="e.g. Dhaka Relief Volunteers" />
                  {fieldErrors.name ? (
                    <FieldError>{fieldErrors.name}</FieldError>
                  ) : null}
                </TextField>

                <TextField
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.type)}
                  name="type"
                  value={type}
                  variant="primary"
                  onChange={(v) => {
                    setType(v);
                    setFieldErrors((p) => ({ ...p, type: "" }));
                  }}
                >
                  <Label>Organization Type</Label>
                  <Input placeholder="NGO, Volunteer Group, Student Club..." />
                  {fieldErrors.type ? (
                    <FieldError>{fieldErrors.type}</FieldError>
                  ) : null}
                </TextField>

                <div className="flex flex-wrap gap-1.5">
                  {ORG_TYPE_PRESETS.map((preset) => {
                    const active = type === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setType(preset);
                          setFieldErrors((p) => ({ ...p, type: "" }));
                        }}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-border bg-surface-secondary text-muted hover:border-accent/40 hover:text-foreground"
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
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
                      {isPending
                        ? "Saving..."
                        : editingId
                          ? "Update organization"
                          : "Add organization"}
                    </>
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <ConfirmDeleteDialog
        description={`Deleting "${deleteTarget?.name ?? ""}" will also remove deliveries and exchange posts owned by it.`}
        isDeleting={isDeleting}
        isOpen={Boolean(deleteTarget)}
        title="Delete organization?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
