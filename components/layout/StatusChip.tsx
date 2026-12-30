"use client";

import { Chip } from "@heroui/react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  COVERAGE_STATUS_META,
  type CoverageStatus,
} from "@/lib/domain/types";

interface StatusChipProps {
  status: CoverageStatus;
  pct?: number;
  size?: "sm" | "md" | "lg";
}

export function StatusChip({ status, pct, size = "sm" }: StatusChipProps) {
  const { t, formatDigits } = useLanguage();
  const meta = COVERAGE_STATUS_META[status];
  const label = t.common.status[status] ?? meta.label;

  return (
    <Chip color={meta.chipColor} size={size} variant="soft">
      <Chip.Label>
        {label}
        {typeof pct === "number" ? ` (${formatDigits(pct)}%)` : ""}
      </Chip.Label>
    </Chip>
  );
}
