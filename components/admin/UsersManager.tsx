"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chip,
  Description,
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
import { Search, UserPlus, Users } from "lucide-react";
import {
  createAdminUserAction,
  deleteAdminUserAction,
  updateUserProfileAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { EmptyState } from "@/components/states/EmptyState";
import { getUserAvatarUrl } from "@/lib/domain/avatars";
import { getInitials } from "@/lib/domain/format";
import type {
  AdminUserRecord,
  OrganizationRecord,
  UserRole,
} from "@/lib/domain/types";
import {
  adminUserCreateSchema,
  adminUserUpdateSchema,
} from "@/lib/validation/admin";

interface UsersManagerProps {
  users: AdminUserRecord[];
  organizations: OrganizationRecord[];
  currentUserId: string;
}

const ROLES: UserRole[] = ["admin", "coordinator", "volunteer"];

function getRoleChipColor(
  role: UserRole,
): "accent" | "success" | "warning" {
  if (role === "admin") return "accent";
  if (role === "coordinator") return "success";
  return "warning";
}

export function UsersManager({
  users,
  organizations,
  currentUserId,
}: UsersManagerProps) {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("coordinator");
  const [orgId, setOrgId] = useState<string>(organizations[0]?.id ?? "");

  const [searchQuery, setSearchQuery] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [modalError, setModalError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AdminUserRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.role.toLowerCase().includes(query) ||
        (u.orgName ?? "platform admin").toLowerCase().includes(query),
    );
  }, [searchQuery, users]);

  function openAddModal() {
    setEditingUser(null);
    setEmail("");
    setPassword("");
    setFullName("");
    setRole("coordinator");
    setOrgId(organizations[0]?.id ?? "");
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  function startEdit(user: AdminUserRecord) {
    setEditingUser(user);
    setEmail(user.email);
    setPassword("");
    setFullName(user.fullName);
    setRole(user.role);
    setOrgId(user.orgId ?? organizations[0]?.id ?? "");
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

    if (editingUser) {
      const parsed = adminUserUpdateSchema.safeParse({
        userId: editingUser.id,
        fullName,
        role,
        orgId: role === "admin" ? null : orgId || null,
        password,
      });

      if (!parsed.success) {
        const next: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          if (!next[key]) next[key] = issue.message;
        }
        setFieldErrors(next);
        setModalError(
          parsed.error.issues[0]?.message ?? "Invalid user fields.",
        );
        return;
      }

      setIsSaving(true);
      try {
        const res = await updateUserProfileAction(parsed.data);
        if (!res.ok) {
          setModalError(res.error);
          return;
        }
        setSuccessMsg(`Updated profile for ${parsed.data.fullName}.`);
        setIsModalOpen(false);
        setEditingUser(null);
        router.refresh();
      } catch {
        setModalError("Failed updating user.");
      } finally {
        setIsSaving(false);
      }
      return;
    }

    const parsed = adminUserCreateSchema.safeParse({
      email,
      password,
      fullName,
      role,
      orgId: role === "admin" ? null : orgId || null,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setModalError(parsed.error.issues[0]?.message ?? "Invalid user fields.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await createAdminUserAction(parsed.data);
      if (!res.ok) {
        setModalError(res.error);
        return;
      }
      setSuccessMsg(`Created pre-confirmed account for ${parsed.data.email}.`);
      setIsModalOpen(false);
      router.refresh();
    } catch {
      setModalError("Failed creating user.");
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
      const res = await deleteAdminUserAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg(`Deleted user "${deleteTarget.email}".`);
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Failed deleting user.");
    } finally {
      setIsDeleting(false);
    }
  }

  const isEditingSelf = editingUser?.id === currentUserId;

  return (
    <div className="flex flex-col gap-5">
      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>User action failed</Alert.Title>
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
              Registered Accounts ({users.length})
            </Card.Title>
            <Card.Description>
              Accounts created here are email-confirmed immediately with
              server-enforced role access.
            </Card.Description>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <TextField
              aria-label="Search users"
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
                  placeholder="Search name, email, role..."
                />
              </div>
            </TextField>

            <Button
              className="w-full justify-center sm:w-auto"
              variant="primary"
              onPress={openAddModal}
            >
              <UserPlus aria-hidden="true" className="size-4" />
              <span>Add User</span>
            </Button>
          </div>
        </Card.Header>

        <Card.Content>
          {users.length === 0 ? (
            <EmptyState
              action={
                <Button size="sm" variant="primary" onPress={openAddModal}>
                  <UserPlus aria-hidden="true" className="size-4" />
                  Create first account
                </Button>
              }
              description="Create pre-confirmed coordinator or volunteer accounts."
              title="No users found"
            />
          ) : filteredUsers.length === 0 ? (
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
              description="No user accounts match your search query."
              title="No matching users"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content
                  aria-label="Platform users"
                  className="min-w-[680px]"
                >
                  <Table.Header>
                    <Table.Column isRowHeader>Name</Table.Column>
                    <Table.Column>Email</Table.Column>
                    <Table.Column>Role</Table.Column>
                    <Table.Column>Organization</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredUsers.map((u) => {
                      const chipColor = getRoleChipColor(u.role);
                      return (
                        <Table.Row key={u.id}>
                          <Table.Cell className="font-semibold text-foreground">
                            <div className="flex items-center gap-2.5">
                              <Avatar color={chipColor} size="sm">
                                <Avatar.Image
                                  alt={u.fullName}
                                  src={getUserAvatarUrl(u.email, u.role)}
                                />
                                <Avatar.Fallback>
                                  {getInitials(u.fullName)}
                                </Avatar.Fallback>
                              </Avatar>
                              <span>{u.fullName}</span>
                              {u.id === currentUserId ? (
                                <Chip color="default" size="sm" variant="soft">
                                  <Chip.Label>You</Chip.Label>
                                </Chip>
                              ) : null}
                            </div>
                          </Table.Cell>
                          <Table.Cell className="font-mono text-xs text-muted">
                            {u.email}
                          </Table.Cell>
                          <Table.Cell>
                            <Chip color={chipColor} size="sm" variant="soft">
                              <Chip.Label className="capitalize">
                                {u.role}
                              </Chip.Label>
                            </Chip>
                          </Table.Cell>
                          <Table.Cell>
                            {u.orgName ?? "Platform Admin"}
                          </Table.Cell>
                          <Table.Cell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onPress={() => startEdit(u)}
                              >
                                Edit
                              </Button>
                              {u.id !== currentUserId ? (
                                <Button
                                  size="sm"
                                  variant="danger-soft"
                                  onPress={() => setDeleteTarget(u)}
                                >
                                  Delete
                                </Button>
                              ) : null}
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
                <Users aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <div className="flex min-w-0 flex-col gap-0.5">
                <Modal.Heading className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
                  {editingUser
                    ? `Edit User — ${editingUser.fullName}`
                    : "Create User Account"}
                </Modal.Heading>
                <p className="text-xs text-muted">
                  {editingUser
                    ? "Update role assignment, agency affiliation, or reset password."
                    : "Account is email-confirmed immediately and ready for sign-in."}
                </p>
              </div>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
              <Modal.Body className="flex flex-col gap-4">
                {modalError ? (
                  <Alert status="danger" className="rounded-xl">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Check account details</Alert.Title>
                      <Alert.Description>{modalError}</Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <TextField
                    fullWidth
                    isDisabled={Boolean(editingUser)}
                    isInvalid={Boolean(fieldErrors.email)}
                    isRequired={!editingUser}
                    name="email"
                    type="email"
                    value={email}
                    variant="primary"
                    onChange={(v) => {
                      setEmail(v);
                      setFieldErrors((p) => ({ ...p, email: "" }));
                    }}
                  >
                    <Label>Email</Label>
                    <Input placeholder="user@relieflink.demo" />
                    {fieldErrors.email ? (
                      <FieldError>{fieldErrors.email}</FieldError>
                    ) : null}
                  </TextField>

                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.fullName)}
                    name="fullName"
                    value={fullName}
                    variant="primary"
                    onChange={(v) => {
                      setFullName(v);
                      setFieldErrors((p) => ({ ...p, fullName: "" }));
                    }}
                  >
                    <Label>Full Name</Label>
                    <Input placeholder="Coordinator or Volunteer name" />
                    {fieldErrors.fullName ? (
                      <FieldError>{fieldErrors.fullName}</FieldError>
                    ) : null}
                  </TextField>
                </div>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <Select
                    fullWidth
                    isRequired
                    isDisabled={isEditingSelf}
                    name="role"
                    value={role}
                    variant="primary"
                    onChange={(key) => {
                      if (key) setRole(String(key) as UserRole);
                    }}
                  >
                    <Label>Role</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    {isEditingSelf ? (
                      <Description>
                        Signed-in Admin role cannot be changed here.
                      </Description>
                    ) : null}
                    <Select.Popover>
                      <ListBox>
                        {ROLES.map((r) => (
                          <ListBox.Item key={r} id={r} textValue={r}>
                            <span className="capitalize">{r}</span>
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>

                  {role !== "admin" ? (
                    <Select
                      fullWidth
                      isRequired
                      isInvalid={Boolean(fieldErrors.orgId)}
                      name="orgId"
                      value={orgId || null}
                      variant="primary"
                      onChange={(key) => {
                        setOrgId(key ? String(key) : "");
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
                </div>

                <TextField
                  fullWidth
                  isInvalid={Boolean(fieldErrors.password)}
                  isRequired={!editingUser}
                  name="password"
                  type="password"
                  value={password}
                  variant="primary"
                  onChange={(v) => {
                    setPassword(v);
                    setFieldErrors((p) => ({ ...p, password: "" }));
                  }}
                >
                  <Label>
                    {editingUser ? "New Password (optional)" : "Initial Password"}
                  </Label>
                  <Input
                    placeholder={
                      editingUser
                        ? "Leave blank to keep current password"
                        : "Minimum 8 characters"
                    }
                  />
                  {editingUser ? (
                    <Description>
                      Set a new password (min 8 characters) only if resetting
                      user credentials.
                    </Description>
                  ) : null}
                  {fieldErrors.password ? (
                    <FieldError>{fieldErrors.password}</FieldError>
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
                      {isPending
                        ? "Saving..."
                        : editingUser
                          ? "Update user"
                          : "Create user"}
                    </>
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <ConfirmDeleteDialog
        description={`Deleting "${deleteTarget?.email ?? ""}" removes their login access immediately.`}
        isDeleting={isDeleting}
        isOpen={Boolean(deleteTarget)}
        title="Delete user account?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
