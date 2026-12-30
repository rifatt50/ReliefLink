export type UserRole = "admin" | "coordinator" | "volunteer";

export const ITEM_CATEGORIES = [
  "food",
  "water",
  "medicine",
  "hygiene",
  "shelter",
  "clothing",
  "other",
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  food: "Food Packs",
  water: "Drinking Water & Purifiers",
  medicine: "Medicine & First Aid",
  hygiene: "Hygiene Kits",
  shelter: "Shelter & Tarpaulins",
  clothing: "Clothing & Blankets",
  other: "Other Supplies",
};

export const DELIVERY_STATUSES = ["planned", "delivered"] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export type CoverageStatus = "uncovered" | "partial" | "covered";

export const COVERAGE_STATUS_META: Record<
  CoverageStatus,
  { label: string; chipColor: "danger" | "warning" | "success"; hex: string }
> = {
  uncovered: { label: "Uncovered", chipColor: "danger", hex: "#dc2626" },
  partial: { label: "Partial", chipColor: "warning", hex: "#d97706" },
  covered: { label: "Covered", chipColor: "success", hex: "#16a34a" },
};

export interface AreaCoverageSummary {
  areaId: string;
  name: string;
  upazila: string;
  district: string;
  lat: number;
  lng: number;
  affectedHouseholds: number;
  householdsReached: number;
  deliveredCount: number;
  plannedCount: number;
  coveragePct: number;
  status: CoverageStatus;
}

export interface AreaCoverageDetail extends AreaCoverageSummary {
  deliveredOrgs: string[];
  plannedOrgs: string[];
}

export interface PublicDashboardStats {
  totalDeliveries: number;
  deliveredCount: number;
  plannedCount: number;
  totalHouseholdsReached: number;
  totalAffectedHouseholds: number;
  overallCoveragePct: number;
  statusCounts: Record<CoverageStatus, number>;
  activeOrganizationsCount: number;
  windowDays: number;
  thresholdPct: number;
}

export interface ConflictEntry {
  id: string;
  orgId: string;
  orgName: string;
  itemCategory: ItemCategory;
  quantity: number;
  householdsReached: number;
  deliveryDate: string;
}

export type ConflictReason = "area_already_covered" | "other_org_planned";

export interface ConflictCheckResult {
  hasConflicts: boolean;
  areaId: string;
  areaName: string;
  areaStatus: CoverageStatus;
  coveragePct: number;
  reasons: ConflictReason[];
  conflictingDeliveries: ConflictEntry[];
}

export interface DeliveryListItem {
  id: string;
  areaId: string;
  areaName: string;
  district: string;
  orgId: string;
  orgName: string;
  itemCategory: ItemCategory;
  quantity: number;
  householdsReached: number;
  deliveryDate: string;
  status: DeliveryStatus;
  createdAt: string;
}

export interface SessionContext {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  orgId: string | null;
  orgName: string | null;
}

export const POST_TYPES = ["offer", "request"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const POST_STATUSES = ["open", "claimed", "fulfilled"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export interface ExchangePostItem {
  id: string;
  type: PostType;
  orgId: string;
  orgName: string;
  areaId: string | null;
  areaName: string | null;
  district: string | null;
  itemCategory: ItemCategory;
  quantity: number;
  status: PostStatus;
  claimedByOrgId: string | null;
  claimedByOrgName: string | null;
  createdAt: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  type: string;
  createdAt: string;
}

export interface AreaRecord {
  id: string;
  name: string;
  upazila: string;
  district: string;
  lat: number;
  lng: number;
  affectedHouseholds: number;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  orgId: string | null;
  orgName: string | null;
  createdAt: string;
}

export interface AppSettingsRecord {
  coverageWindowDays: number;
  coveredThresholdPct: number;
}
