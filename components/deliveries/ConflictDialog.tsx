"use client";

import { AlertDialog, Button, Chip, Spinner } from "@heroui/react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { formatBdDate } from "@/lib/domain/format";
import {
  COVERAGE_STATUS_META,
  type ConflictCheckResult,
} from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface ConflictDialogProps {
  isOpen: boolean;
  isSubmitting: boolean;
  conflict: ConflictCheckResult | null;
  onCancel: () => void;
  onContinueAnyway: () => void;
}

export function ConflictDialog({
  isOpen,
  isSubmitting,
  conflict,
  onCancel,
  onContinueAnyway,
}: ConflictDialogProps) {
  const { locale, t, formatDigits } = useLanguage();

  if (!conflict) return null;

  const statusMeta = COVERAGE_STATUS_META[conflict.areaStatus];
  const statusLabel = t.common.status[conflict.areaStatus];

  return (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          onCancel();
        }
      }}
    >
      <AlertDialog.Backdrop variant="blur">
        <AlertDialog.Container>
          <AlertDialog.Dialog className="mx-3 max-h-[88dvh] overflow-y-auto sm:mx-0 sm:max-w-[500px]">
            <AlertDialog.Header>
              <AlertDialog.Icon status="warning" />
              <AlertDialog.Heading>
                {formatMessage(
                  t.deliveries.conflictHeadingFormat,
                  { area: conflict.areaName },
                  locale,
                )}
              </AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body className="flex flex-col gap-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted">
                  {t.deliveries.conflictCurrentCoverage}
                </span>
                <Chip color={statusMeta.chipColor} size="sm" variant="soft">
                  <Chip.Label>
                    {statusLabel} ({formatDigits(conflict.coveragePct)}%)
                  </Chip.Label>
                </Chip>
              </div>

              {conflict.reasons.includes("area_already_covered") ? (
                <p className="text-foreground">
                  {t.deliveries.conflictAlreadyCoveredMsg}
                </p>
              ) : null}

              {conflict.conflictingDeliveries.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="font-medium text-foreground">
                    {t.deliveries.conflictPlannedListTitle}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {conflict.conflictingDeliveries.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-xl border border-border bg-surface-secondary p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            {entry.orgName}
                          </span>
                          <span className="text-muted">
                            {formatBdDate(entry.deliveryDate, locale)}
                          </span>
                        </div>
                        <p className="mt-1 text-muted">
                          {formatMessage(
                            t.deliveries.conflictEntryFormat,
                            {
                              category: t.common.categories[entry.itemCategory],
                              qty: entry.quantity,
                              households: entry.householdsReached,
                            },
                            locale,
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <p className="text-xs text-muted">
                {t.deliveries.conflictAdvisoryNote}
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer className="flex-col-reverse gap-2 sm:flex-row">
              <Button
                className="w-full sm:w-auto"
                isDisabled={isSubmitting}
                variant="tertiary"
                onPress={onCancel}
              >
                {t.deliveries.conflictCancelBtn}
              </Button>
              <Button
                className="w-full sm:w-auto"
                isPending={isSubmitting}
                variant="primary"
                onPress={onContinueAnyway}
              >
                {({ isPending }) => (
                  <>
                    {isPending ? <Spinner color="current" size="sm" /> : null}
                    {isPending
                      ? t.deliveries.conflictSavingBtn
                      : t.deliveries.conflictContinueBtn}
                  </>
                )}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
