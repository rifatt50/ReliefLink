"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  FieldError,
  Form,
  Input,
  Label,
  Modal,
  Spinner,
  Table,
  TextField,
} from "@heroui/react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  Plus,
  Search,
} from "lucide-react";
import {
  createAreaAction,
  deleteAreaAction,
  updateAreaAction,
} from "@/actions/admin";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { EmptyState } from "@/components/states/EmptyState";
import type { AreaRecord } from "@/lib/domain/types";
import { areaSchema } from "@/lib/validation/admin";

interface AreasManagerProps {
  areas: AreaRecord[];
}

interface PlaceSearchResult {
  id: string;
  areaHint: string;
  upazilaHint: string;
  districtHint: string;
  label: string;
  fullAddress: string;
  lat: number;
  lng: number;
}

export function AreasManager({ areas }: AreasManagerProps) {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [upazila, setUpazila] = useState("");
  const [district, setDistrict] = useState("Feni");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [affectedHouseholds, setAffectedHouseholds] = useState("250");

  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<PlaceSearchResult[]>([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState<string | null>(null);
  const [selectedPlaceLabel, setSelectedPlaceLabel] = useState("");
  const [showManualCoords, setShowManualCoords] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [modalError, setModalError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AreaRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredAreas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return areas;
    return areas.filter(
      (area) =>
        area.name.toLowerCase().includes(query) ||
        area.upazila.toLowerCase().includes(query) ||
        area.district.toLowerCase().includes(query),
    );
  }, [areas, searchQuery]);

  function openAddModal() {
    setEditingId(null);
    setName("");
    setUpazila("");
    setDistrict("Feni");
    setLat("");
    setLng("");
    setAffectedHouseholds("250");
    setPlaceQuery("");
    setPlaceResults([]);
    setPlaceSearchError(null);
    setSelectedPlaceLabel("");
    setShowManualCoords(false);
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  function startEdit(area: AreaRecord) {
    setEditingId(area.id);
    setName(area.name);
    setUpazila(area.upazila);
    setDistrict(area.district);
    setLat(String(area.lat));
    setLng(String(area.lng));
    setAffectedHouseholds(String(area.affectedHouseholds));
    setPlaceQuery("");
    setPlaceResults([]);
    setPlaceSearchError(null);
    setSelectedPlaceLabel(`${area.name}, ${area.upazila}, ${area.district}`);
    setShowManualCoords(false);
    setFieldErrors({});
    setModalError(null);
    setIsModalOpen(true);
  }

  async function handlePlaceSearch() {
    const trimmed = placeQuery.trim();
    setPlaceSearchError(null);

    if (trimmed.length < 2) {
      setPlaceSearchError("Type at least 2 characters to search a map place.");
      return;
    }

    setIsSearchingPlace(true);
    try {
      const response = await fetch(
        `/api/geocode?q=${encodeURIComponent(trimmed)}`,
      );
      const body = (await response.json()) as {
        results?: PlaceSearchResult[];
        error?: string;
      };

      if (!response.ok) {
        setPlaceResults([]);
        setPlaceSearchError(
          body.error ?? "Could not look up that address right now.",
        );
        return;
      }

      const matches = body.results ?? [];
      setPlaceResults(matches);
      if (matches.length === 0) {
        setPlaceSearchError(
          "No matching place found in Bangladesh. Try a nearby town, upazila, or adjust coordinates manually.",
        );
      }
    } catch {
      setPlaceResults([]);
      setPlaceSearchError("Network error while looking up the map address.");
    } finally {
      setIsSearchingPlace(false);
    }
  }

  function selectPlace(result: PlaceSearchResult) {
    setLat(result.lat.toFixed(5));
    setLng(result.lng.toFixed(5));
    setSelectedPlaceLabel(result.label);

    if (!name.trim() && result.areaHint) {
      setName(result.areaHint);
    }
    if (result.upazilaHint && (!upazila.trim() || !editingId)) {
      setUpazila(result.upazilaHint);
    }
    if (result.districtHint && (!district.trim() || !editingId)) {
      setDistrict(result.districtHint);
    }

    setPlaceResults([]);
    setPlaceSearchError(null);
    setModalError(null);
    setFieldErrors((p) => ({
      ...p,
      lat: "",
      lng: "",
      ...(result.areaHint ? { name: "" } : {}),
      ...(result.upazilaHint ? { upazila: "" } : {}),
      ...(result.districtHint ? { district: "" } : {}),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setModalError(null);
    setErrorMsg(null);
    setSuccessMsg(null);
    setFieldErrors({});

    if (!lat.trim() || !lng.trim()) {
      setFieldErrors({
        lat: "Pin a map location first.",
        lng: "Pin a map location first.",
      });
      setModalError("Search and select a map location before saving.");
      return;
    }

    const parsed = areaSchema.safeParse({
      name,
      upazila,
      district,
      lat,
      lng,
      affectedHouseholds,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      if (next.lat || next.lng) {
        setShowManualCoords(true);
      }
      setModalError(parsed.error.issues[0]?.message ?? "Invalid area fields.");
      return;
    }

    setIsSaving(true);
    try {
      const res = editingId
        ? await updateAreaAction(editingId, parsed.data)
        : await createAreaAction(parsed.data);

      if (!res.ok) {
        setModalError(res.error);
        return;
      }

      setSuccessMsg(
        editingId
          ? `Updated area "${parsed.data.name}".`
          : `Added area "${parsed.data.name}". It now appears as Uncovered on the map.`,
      );
      setIsModalOpen(false);
      setEditingId(null);
      router.refresh();
    } catch {
      setModalError("Failed to save area.");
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
      const res = await deleteAreaAction(deleteTarget.id);
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setSuccessMsg(`Deleted area "${deleteTarget.name}".`);
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Failed to delete area.");
    } finally {
      setIsDeleting(false);
    }
  }

  const hasPinnedCoords = Boolean(lat.trim() && lng.trim());

  return (
    <div className="flex flex-col gap-5">
      {errorMsg ? (
        <Alert status="danger" className="rounded-xl">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Area action failed</Alert.Title>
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
              Relief Areas ({areas.length})
            </Card.Title>
            <Card.Description>
              New zones appear immediately on the Coverage Map as Uncovered
              until deliveries arrive.
            </Card.Description>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <TextField
              aria-label="Search areas"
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
                  placeholder="Search area, upazila..."
                />
              </div>
            </TextField>

            <Button
              className="w-full justify-center sm:w-auto"
              variant="primary"
              onPress={openAddModal}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Add Area</span>
            </Button>
          </div>
        </Card.Header>

        <Card.Content>
          {areas.length === 0 ? (
            <EmptyState
              action={
                <Button size="sm" variant="primary" onPress={openAddModal}>
                  <Plus aria-hidden="true" className="size-4" />
                  Add first area
                </Button>
              }
              description="Add your first flood relief zone to start tracking coverage."
              title="No relief areas defined"
            />
          ) : filteredAreas.length === 0 ? (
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
              description="No relief areas match your search query."
              title="No matching areas"
            />
          ) : (
            <Table>
              <Table.ScrollContainer className="sticky-table-scroll">
                <Table.Content aria-label="Relief areas" className="min-w-[680px]">
                  <Table.Header>
                    <Table.Column isRowHeader>Area</Table.Column>
                    <Table.Column>Upazila</Table.Column>
                    <Table.Column>District</Table.Column>
                    <Table.Column>Households</Table.Column>
                    <Table.Column>Map Location</Table.Column>
                    <Table.Column>Actions</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {filteredAreas.map((area) => (
                      <Table.Row key={area.id}>
                        <Table.Cell className="font-semibold text-foreground">
                          {area.name}
                        </Table.Cell>
                        <Table.Cell>{area.upazila}</Table.Cell>
                        <Table.Cell>{area.district}</Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {area.affectedHouseholds.toLocaleString()}
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex items-center gap-1.5 text-xs text-muted">
                            <MapPin
                              aria-hidden="true"
                              className="size-3.5 shrink-0 text-accent"
                            />
                            <span className="font-medium text-foreground">
                              {area.upazila}, {area.district}
                            </span>
                            <span className="hidden font-mono text-[11px] text-muted xl:inline tabular-nums">
                              ({area.lat.toFixed(2)}°N, {area.lng.toFixed(2)}°E)
                            </span>
                          </div>
                        </Table.Cell>
                        <Table.Cell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={() => startEdit(area)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger-soft"
                              onPress={() => setDeleteTarget(area)}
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
                <MapPin aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <div className="flex min-w-0 flex-col gap-0.5">
                <Modal.Heading className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
                  {editingId ? "Edit Relief Area" : "Add Relief Area"}
                </Modal.Heading>
                <p className="text-xs text-muted">
                  {editingId
                    ? "Search a new map address or update zone details and household count."
                    : "Search a place name in Bangladesh to pin its map location automatically."}
                </p>
              </div>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
              <Modal.Body className="flex flex-col gap-4">
                {modalError ? (
                  <Alert status="danger" className="rounded-xl">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Check area details</Alert.Title>
                      <Alert.Description>{modalError}</Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                {/* Human-Readable Map Place Search */}
                <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-surface-secondary/50 p-3.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-foreground">
                      Map Location Search
                    </span>
                    <span className="text-[11px] text-muted">
                      Search a union, bazaar, or town on OpenStreetMap to fill
                      location coordinates.
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <TextField
                      aria-label="Search Bangladesh place or address"
                      className="w-full sm:flex-1"
                      value={placeQuery}
                      variant="primary"
                      onChange={setPlaceQuery}
                    >
                      <div className="relative flex items-center">
                        <Search
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3 z-10 size-3.5 text-muted"
                        />
                        <Input
                          className="ps-8"
                          placeholder="e.g. Parshuram, Feni or Hatiya, Noakhali"
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              void handlePlaceSearch();
                            }
                          }}
                        />
                      </div>
                    </TextField>

                    <Button
                      className="w-full sm:w-auto"
                      isPending={isSearchingPlace}
                      type="button"
                      variant="secondary"
                      onPress={() => void handlePlaceSearch()}
                    >
                      {({ isPending }) => (
                        <>
                          {isPending ? (
                            <Spinner color="current" size="sm" />
                          ) : null}
                          {isPending ? "Searching..." : "Search"}
                        </>
                      )}
                    </Button>
                  </div>

                  {placeSearchError ? (
                    <p className="text-xs text-danger">{placeSearchError}</p>
                  ) : null}

                  {placeResults.length > 0 ? (
                    <ul
                      aria-label="Matching map places"
                      className="flex max-h-44 flex-col divide-y divide-separator overflow-y-auto rounded-xl border border-border bg-surface"
                    >
                      {placeResults.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => selectPlace(item)}
                            className="flex w-full items-start gap-2.5 px-3 py-2.5 text-start transition-colors hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 size-3.5 shrink-0 text-accent"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-foreground">
                                {item.label}
                              </p>
                              <p className="truncate text-[11px] text-muted">
                                {item.fullAddress}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {hasPinnedCoords ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/30 bg-accent/[0.05] px-3 py-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                        <CheckCircle2
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-accent"
                        />
                        <span className="truncate">
                          {selectedPlaceLabel || "Map pin coordinates ready"}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
                        {Number(lat).toFixed(3)}, {Number(lng).toFixed(3)}
                      </span>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted">
                      Search and pick a place above to pin GPS coordinates
                      before saving.
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowManualCoords((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-foreground"
                    >
                      <span>
                        {showManualCoords
                          ? "Hide manual coordinates"
                          : "Adjust coordinates manually"}
                      </span>
                      {showManualCoords ? (
                        <ChevronUp aria-hidden="true" className="size-3.5" />
                      ) : (
                        <ChevronDown aria-hidden="true" className="size-3.5" />
                      )}
                    </button>
                  </div>

                  {showManualCoords ? (
                    <div className="grid items-start gap-3 border-t border-separator/80 pt-3 sm:grid-cols-2">
                      <TextField
                        fullWidth
                        isRequired
                        isInvalid={Boolean(fieldErrors.lat)}
                        name="lat"
                        type="number"
                        value={lat}
                        variant="primary"
                        onChange={(v) => {
                          setLat(v);
                          setSelectedPlaceLabel("");
                          setFieldErrors((p) => ({ ...p, lat: "" }));
                        }}
                      >
                        <Label>Latitude</Label>
                        <Input placeholder="23.05" step="any" />
                        {fieldErrors.lat ? (
                          <FieldError>{fieldErrors.lat}</FieldError>
                        ) : null}
                      </TextField>

                      <TextField
                        fullWidth
                        isRequired
                        isInvalid={Boolean(fieldErrors.lng)}
                        name="lng"
                        type="number"
                        value={lng}
                        variant="primary"
                        onChange={(v) => {
                          setLng(v);
                          setSelectedPlaceLabel("");
                          setFieldErrors((p) => ({ ...p, lng: "" }));
                        }}
                      >
                        <Label>Longitude</Label>
                        <Input placeholder="91.42" step="any" />
                        {fieldErrors.lng ? (
                          <FieldError>{fieldErrors.lng}</FieldError>
                        ) : null}
                      </TextField>
                    </div>
                  ) : null}
                </div>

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
                  <Label>Area Name</Label>
                  <Input placeholder="e.g. Anandapur Union" />
                  {fieldErrors.name ? (
                    <FieldError>{fieldErrors.name}</FieldError>
                  ) : null}
                </TextField>

                <div className="grid items-start gap-4 sm:grid-cols-2">
                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.upazila)}
                    name="upazila"
                    value={upazila}
                    variant="primary"
                    onChange={(v) => {
                      setUpazila(v);
                      setFieldErrors((p) => ({ ...p, upazila: "" }));
                    }}
                  >
                    <Label>Upazila</Label>
                    <Input placeholder="e.g. Fulgazi" />
                    {fieldErrors.upazila ? (
                      <FieldError>{fieldErrors.upazila}</FieldError>
                    ) : null}
                  </TextField>

                  <TextField
                    fullWidth
                    isRequired
                    isInvalid={Boolean(fieldErrors.district)}
                    name="district"
                    value={district}
                    variant="primary"
                    onChange={(v) => {
                      setDistrict(v);
                      setFieldErrors((p) => ({ ...p, district: "" }));
                    }}
                  >
                    <Label>District</Label>
                    <Input placeholder="Feni or Noakhali" />
                    {fieldErrors.district ? (
                      <FieldError>{fieldErrors.district}</FieldError>
                    ) : null}
                  </TextField>
                </div>

                <TextField
                  fullWidth
                  isRequired
                  isInvalid={Boolean(fieldErrors.affectedHouseholds)}
                  name="affectedHouseholds"
                  type="number"
                  value={affectedHouseholds}
                  variant="primary"
                  onChange={(v) => {
                    setAffectedHouseholds(v);
                    setFieldErrors((p) => ({ ...p, affectedHouseholds: "" }));
                  }}
                >
                  <Label>Estimated Affected Households</Label>
                  <Input min={0} step={1} />
                  {fieldErrors.affectedHouseholds ? (
                    <FieldError>{fieldErrors.affectedHouseholds}</FieldError>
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
                        : editingId
                          ? "Save changes"
                          : "Add area"}
                    </>
                  )}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      <ConfirmDeleteDialog
        description={`Deleting "${deleteTarget?.name ?? ""}" will also remove deliveries linked to this area.`}
        isDeleting={isDeleting}
        isOpen={Boolean(deleteTarget)}
        title="Delete relief area?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
