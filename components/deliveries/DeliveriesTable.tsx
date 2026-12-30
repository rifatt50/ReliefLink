"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Card, Chip, Spinner, Table } from "@heroui/react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { EmptyState } from "@/components/states/EmptyState";
import { type DeliveryListItem, type UserRole } from "@/lib/domain/types";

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
  const { t, formatNumber, formatDigits } = useLanguage();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  return (
    <Card variant="default">
      <Card.Header>
        <Card.Title>
          {role === "admin"
            ? t.deliveries.tableAdminTitle
            : t.deliveries.tableOrgTitle}
        </Card.Title>
        <Card.Description>{t.deliveries.tableDesc}</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        {errorMsg ? (
          <Alert status="danger" className="rounded-xl">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{t.deliveries.updateFailedTitle}</Alert.Title>
              <Alert.Description>{errorMsg}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}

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
                {deliveries.map((item) => {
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
                      <Table.Cell>{formatNumber(item.quantity)}</Table.Cell>
                      <Table.Cell>
                        {formatNumber(item.householdsReached)}
                      </Table.Cell>
                      <Table.Cell>{formatDigits(item.deliveryDate)}</Table.Cell>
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
      </Card.Content>
    </Card>
  );
}
