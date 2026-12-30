"use client";

import { useLanguage } from "@/components/i18n/LanguageProvider";
import { COVERAGE_STATUS_META, type CoverageStatus } from "@/lib/domain/types";
import { formatMessage } from "@/lib/i18n/dictionary";

interface LegendProps {
  thresholdPct?: number;
}

const LEGEND_BANGLA_LABELS: Record<CoverageStatus, string> = {
  uncovered: "ত্রাণ পৌঁছায়নি",
  partial: "আংশিক",
  covered: "পৌঁছেছে",
};

export function Legend({ thresholdPct = 70 }: LegendProps) {
  const { locale, t } = useLanguage();

  const legendItems: Array<{
    status: CoverageStatus;
    banglaLabel: string;
    detailText: string;
  }> = [
    {
      status: "uncovered",
      banglaLabel: LEGEND_BANGLA_LABELS.uncovered,
      detailText: t.mapPage.legendZeroReached,
    },
    {
      status: "partial",
      banglaLabel: LEGEND_BANGLA_LABELS.partial,
      detailText: formatMessage(
        t.mapPage.legendPartialReachedFormat,
        { max: thresholdPct - 1 },
        locale,
      ),
    },
    {
      status: "covered",
      banglaLabel: LEGEND_BANGLA_LABELS.covered,
      detailText: formatMessage(
        t.mapPage.legendCoveredReachedFormat,
        { threshold: thresholdPct },
        locale,
      ),
    },
  ];

  return (
    <div
      aria-label="Coverage map legend"
      className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-2xl border border-border bg-surface px-3 py-2.5 text-xs shadow-2xs sm:gap-x-5 sm:gap-y-2 sm:px-4 sm:py-3"
    >
      <span className="font-semibold text-foreground">{t.mapPage.legendTitle}</span>
      {legendItems.map((item) => {
        const meta = COVERAGE_STATUS_META[item.status];
        const statusLabel = t.common.status[item.status];
        return (
          <div key={item.status} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-full border border-white shadow-xs"
              style={{ backgroundColor: meta.hex }}
            />
            <span className="font-semibold text-foreground">{statusLabel}</span>
            {locale === "en" ? (
              <>
                <span aria-hidden="true" className="text-muted">
                  ·
                </span>
                <span
                  className="font-bengali font-medium text-foreground/85"
                  lang="bn"
                >
                  {item.banglaLabel}
                </span>
              </>
            ) : null}
            <span className="text-muted tabular-nums">({item.detailText})</span>
          </div>
        );
      })}
    </div>
  );
}
