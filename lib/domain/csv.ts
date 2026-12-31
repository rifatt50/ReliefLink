import {
  formatActivityTimestamp,
  narrateActivity,
  type ActivityLogItem,
} from "@/lib/domain/activity";
import { formatBdDate } from "@/lib/domain/format";
import type { DeliveryListItem } from "@/lib/domain/types";
import { getDictionary, type Locale } from "@/lib/i18n/dictionary";

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

/**
 * Escapes a single CSV cell per RFC 4180 while neutralizing spreadsheet
 * formula injection prefixes on untrusted string values.
 */
export function escapeCsvCell(
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined) {
    return "";
  }

  const raw = String(value);
  if (raw.length === 0) {
    return "";
  }

  const isPlainNumeric = typeof value === "number" && Number.isFinite(value);
  const safe =
    !isPlainNumeric && FORMULA_TRIGGER_RE.test(raw) ? `'${raw}` : raw;

  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }

  return safe;
}

/**
 * Builds an Excel-compatible UTF-8 BOM CSV string using CRLF line endings.
 */
export function buildCsv(
  headers: readonly string[],
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>,
): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

export function buildDeliveriesCsv(
  deliveries: readonly DeliveryListItem[],
  locale: Locale = "en",
): string {
  const t = getDictionary(locale);
  const headers =
    locale === "bn"
      ? [
          "এলাকা",
          "জেলা",
          "সংস্থা",
          "সামগ্রীর ধরন",
          "পরিমাণ",
          "উপকৃত পরিবার",
          "ডেলিভারির তারিখ",
          "স্ট্যাটাস",
          "রেকর্ড সময়",
        ]
      : [
          "Area",
          "District",
          "Organization",
          "Item Category",
          "Quantity",
          "Households Reached",
          "Delivery Date",
          "Status",
          "Logged At",
        ];

  const rows = deliveries.map((item) => [
    item.areaName,
    item.district,
    item.orgName,
    t.common.categories[item.itemCategory] ?? item.itemCategory,
    item.quantity,
    item.householdsReached,
    formatBdDate(item.deliveryDate, locale),
    t.common.status[item.status] ?? item.status,
    formatBdDate(item.createdAt, locale),
  ]);

  return buildCsv(headers, rows);
}

export function buildActivityCsv(
  logs: readonly ActivityLogItem[],
  locale: Locale = "en",
): string {
  const t = getDictionary(locale);
  const headers =
    locale === "bn"
      ? ["সময়", "সংস্থা", "সদস্য", "ভূমিকা", "কার্যক্রম", "তথ্যসূত্র", "বিবরণ"]
      : [
          "Timestamp",
          "Organization",
          "Actor",
          "Role",
          "Operation",
          "Entity",
          "Summary",
        ];

  const rows = logs.map((log) => {
    const narrated = narrateActivity(log, locale);
    return [
      formatActivityTimestamp(log.createdAt, locale),
      log.orgName ?? t.activity.platformGovernanceGroup,
      log.actorName,
      t.common.roles[log.actorRole] ?? log.actorRole,
      narrated.title,
      narrated.entityLabel,
      narrated.sentence,
    ];
  });

  return buildCsv(headers, rows);
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
