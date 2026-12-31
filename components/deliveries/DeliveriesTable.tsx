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
  Table,
  TextField,
} from "@heroui/react";
import { Download, Search } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import { buildDeliveriesCsv, downloadCsvFile } from "@/lib/domain/csv";
import { formatBdDate } from "@/lib/domain/format";
import { type DeliveryListItem, type UserRole } from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface DeliveriesTableProps {
  deliveries: DeliveryListItem[];
  role: UserRole;
  callerOrgId: string | null;
}

export function DeliveriesTable({
  deliveries,
  role,
  callerOrgId,
}: DeliveriesTableProps) {
  const router = useRouter();
  const { locale, t, formatNumber } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredDeliveries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return deliveries;

    return deliveries.filter((item) => {
      const categoryLabel = (
        t.common.categories[item.itemCategory] ?? item.itemCategory
      ).toLowerCase();
      const statusLabel = (
        t.common.status[item.status] ?? item.status
      ).toLowerCase();
      const formattedDate = formatBdDate(item.deliveryDate, locale).toLowerCase();

      return (
        item.areaName.toLowerCase().includes(query) ||
        item.district.toLowerCase().includes(query) ||
        item.orgName.toLowerCase().includes(query) ||
        item.itemCategory.toLowerCase().includes(query) ||
        categoryLabel.includes(query) ||
        item.status.toLowerCase().includes(query) ||
        statusLabel.includes(query) ||
        item.deliveryDate.toLowerCase().includes(query) ||
        formattedDate.includes(query)
      );
    });
  }, [
    deliveries,
    locale,
    searchQuery,
    t.common.categories,
    t.common.status,
  ]);

  function handleExportCsv() {
    const csv = buildDeliveriesCsv(filteredDeliveries, locale);
    const today = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`relieflink-deliveries-${today}.csv`, csv);
  }

  async function handleMarkDelivered(deliveryId: string) {
    setUpdatingId(deliveryId);
    setErrorMsg(null);
    try {
      const response = await fetch(`/api/deliveries/${deliveryId}/deliver`, {
        method: "POST",
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setErrorMsg(body.error ?? t.deliveries.updateFailedMsg);
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg(t.deliveries.updateNetworkMsg);
    } finally {
      setUpdatingId(null);
    }
  }

  if (deliveries.length === 0) {
    return (
      <EmptyState
        title={t.deliveries.emptyTableTitle}
        description={t.deliveries.emptyTableDesc}
      />
    );
  }

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <Card variant="default">
      <Card.Header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Card.Title>
            {role === "admin"
              ? t.deliveries.tableAdminTitle
              : t.deliveries.tableOrgTitle}
          </Card.Title>
          <Card.Description>{t.deliveries.tableDesc}</Card.Description>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <TextField
            aria-label={t.deliveries.searchPlaceholder}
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
                placeholder={t.deliveries.searchPlaceholder}
              />
            </div>
          </TextField>

          <Button
            className="w-full shrink-0 sm:w-auto"
            isDisabled={filteredDeliveries.length === 0}
            size="sm"
            variant="secondary"
            onPress={handleExportCsv}
          >
            <Download aria-hidden="true" className="size-3.5 text-accent" />
            <span>{t.deliveries.exportCsvBtn}</span>
          </Button>
        </div>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        {hasSearch ? (
          <p className="text-xs font-medium text-muted tabular-nums">
            {formatMessage(
              t.deliveries.showingCountFormat,
              {
                shown: filteredDeliveries.length,
                total: deliveries.length,
              },
              locale,
            )}
          </p>
        ) : null}

        {errorMsg ? (
          <Alert status="danger" className="rounded-xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{t.deliveries.updateFailedTitle}</Alert.Title>
              <Alert.Description>{errorMsg}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}

        {filteredDeliveries.length === 0 ? (
          <EmptyState
            action={
              <Button
                size="sm"
                variant="secondary"
                onPress={() => setSearchQuery("")}
              >
                {t.deliveries.clearSearchBtn}
              </Button>
            }
            description={t.deliveries.noMatchingDesc}
            title={t.deliveries.noMatchingTitle}
          />
        ) : (
          <Table>
            <Table.ScrollContainer className="sticky-table-scroll">
              <Table.Content
                aria-label="Relief deliveries list"
                className="min-w-[680px]"
              >
                <Table.Header>
                  <Table.Column isRowHeader>{t.deliveries.colArea}</Table.Column>
                  {role === "admin" ? (
                    <Table.Column>{t.deliveries.colOrganization}</Table.Column>
                  ) : null}
                  <Table.Column>{t.deliveries.colItem}</Table.Column>
                  <Table.Column>{t.deliveries.colQty}</Table.Column>
                  <Table.Column>{t.deliveries.colHouseholds}</Table.Column>
                  <Table.Column>{t.deliveries.colDate}</Table.Column>
                  <Table.Column>{t.deliveries.colStatus}</Table.Column>
                  <Table.Column>{t.deliveries.colAction}</Table.Column>
                </Table.Header>
                <Table.Body>
                  {filteredDeliveries.map((item) => {
                    const canMarkDelivered =
                      item.status === "planned" &&
                      (role === "admin" || item.orgId === callerOrgId);
                    const isBusy = updatingId === item.id;

                    return (
                      <Table.Row key={item.id}>
                        <Table.Cell>
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">
                              {item.areaName}
                            </span>
                            <span className="text-xs text-muted">
                              {item.district}
                            </span>
                          </div>
                        </Table.Cell>
                        {role === "admin" ? (
                          <Table.Cell>{item.orgName}</Table.Cell>
                        ) : null}
                        <Table.Cell>
                          {t.common.categories[item.itemCategory]}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {formatNumber(item.quantity)}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {formatNumber(item.householdsReached)}
                        </Table.Cell>
                        <Table.Cell className="tabular-nums">
                          {formatBdDate(item.deliveryDate, locale)}
                        </Table.Cell>
                        <Table.Cell>
                          <Chip
                            color={
                              item.status === "delivered" ? "success" : "warning"
                            }
                            size="sm"
                            variant="soft"
                          >
                            <Chip.Label>{t.common.status[item.status]}</Chip.Label>
                          </Chip>
                        </Table.Cell>
                        <Table.Cell>
                          {canMarkDelivered ? (
                            <Button
                              isPending={isBusy}
                              size="sm"
                              variant="secondary"
                              onPress={() => handleMarkDelivered(item.id)}
                            >
                              {({ isPending }) => (
                                <>
                                  {isPending ? (
                                    <Spinner color="current" size="sm" />
                                  ) : null}
                                  {isPending
                                    ? t.deliveries.updating
                                    : t.deliveries.markDelivered}
                                </>
                              )}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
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
  );
}
