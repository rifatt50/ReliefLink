import type { DeliveryListItem, ItemCategory } from "@/lib/domain/types";

export interface DeliveryTimelinePoint {
  date: string;
  label: string;
  deliveredHouseholds: number;
  plannedHouseholds: number;
  dispatches: number;
}

export interface CategoryBreakdownPoint {
  category: ItemCategory;
  label: string;
  deliveries: number;
  households: number;
  units: number;
}

export const SHORT_CATEGORY_LABELS: Record<ItemCategory, string> = {
  food: "Food Packs",
  water: "Water & Purifiers",
  medicine: "Medicine",
  hygiene: "Hygiene Kits",
  shelter: "Shelter",
  clothing: "Clothing",
  other: "Other",
};

function formatShortIsoDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/** Aggregates deliveries chronologically by deliveryDate for time-series charts. */
export function buildDeliveryTimeline(
  deliveries: DeliveryListItem[],
): DeliveryTimelinePoint[] {
  const byDate = new Map<
    string,
    { deliveredHouseholds: number; plannedHouseholds: number; dispatches: number }
  >();

  for (const item of deliveries) {
    const existing = byDate.get(item.deliveryDate) ?? {
      deliveredHouseholds: 0,
      plannedHouseholds: 0,
      dispatches: 0,
    };

    if (item.status === "delivered") {
      existing.deliveredHouseholds += item.householdsReached;
    } else {
      existing.plannedHouseholds += item.householdsReached;
    }
    existing.dispatches += 1;
    byDate.set(item.deliveryDate, existing);
  }

  return Array.from(byDate.entries())
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, sums]) => ({
      date,
      label: formatShortIsoDate(date),
      ...sums,
    }));
}

/** Aggregates deliveries by itemCategory for categorical supply breakdown charts. */
export function buildCategoryBreakdown(
  deliveries: DeliveryListItem[],
): CategoryBreakdownPoint[] {
  const byCategory = new Map<
    ItemCategory,
    { deliveries: number; households: number; units: number }
  >();

  for (const item of deliveries) {
    const existing = byCategory.get(item.itemCategory) ?? {
      deliveries: 0,
      households: 0,
      units: 0,
    };

    existing.deliveries += 1;
    existing.households += item.householdsReached;
    existing.units += item.quantity;
    byCategory.set(item.itemCategory, existing);
  }

  return Array.from(byCategory.entries())
    .map(([category, sums]) => ({
      category,
      label: SHORT_CATEGORY_LABELS[category],
      ...sums,
    }))
    .sort(
      (a, b) =>
        b.households - a.households ||
        b.units - a.units ||
        a.label.localeCompare(b.label),
    );
}
