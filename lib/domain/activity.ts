import {
  DICTIONARIES,
  formatDigits,
  formatNumber,
  toBengaliDigits,
  type Locale,
} from "@/lib/i18n/dictionary";
import type { ItemCategory, PostType, UserRole } from "@/lib/domain/types";

export const ACTIVITY_ACTIONS = [
  "delivery_created",
  "delivery_marked_delivered",
  "delivery_updated",
  "delivery_deleted",
  "exchange_created",
  "exchange_claimed",
  "exchange_fulfilled",
  "exchange_updated",
  "exchange_deleted",
  "area_created",
  "area_updated",
  "area_deleted",
  "org_created",
  "org_updated",
  "org_deleted",
  "user_created",
  "user_updated",
  "user_deleted",
  "settings_updated",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export type ActivityEntityType =
  | "delivery"
  | "exchange_post"
  | "area"
  | "organization"
  | "user"
  | "settings";

export interface ActivityMetadata {
  areaName?: string;
  upazila?: string;
  district?: string;
  itemCategory?: ItemCategory;
  quantity?: number;
  householdsReached?: number;
  status?: string;
  deliveryDate?: string;
  postType?: PostType;
  ownerOrgName?: string;
  targetOrgName?: string;
  targetOrgType?: string;
  affectedHouseholds?: number;
  targetUserName?: string;
  targetUserRole?: UserRole;
  coverageWindowDays?: number;
  coveredThresholdPct?: number;
}

export interface ActivityLogItem {
  id: string;
  actorId: string | null;
  actorName: string;
  actorEmail: string | null;
  actorRole: UserRole;
  orgId: string | null;
  orgName: string | null;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string | null;
  metadata: ActivityMetadata;
  createdAt: string;
}

export interface NarratedActivity {
  title: string;
  sentence: string;
  entityLabel: string;
  tone: "accent" | "success" | "warning" | "danger" | "default";
}

const BN_MONTHS = [
  "জানু",
  "ফেব",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টে",
  "অক্টো",
  "নভে",
  "ডিসে",
] as const;

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Formats an ISO timestamp deterministically for Asia/Dhaka in EN or BN. */
export function formatActivityTimestamp(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return formatDigits(iso, locale);
  }

  // Convert UTC timestamp to UTC+6 (Asia/Dhaka) cleanly without host ICU drift
  const dhakaMs = date.getTime() + 6 * 60 * 60 * 1000;
  const dhaka = new Date(dhakaMs);
  const day = dhaka.getUTCDate();
  const monthIdx = dhaka.getUTCMonth();
  const hours24 = dhaka.getUTCHours();
  const minutes = String(dhaka.getUTCMinutes()).padStart(2, "0");
  const periodHour = hours24 % 12 || 12;

  if (locale === "bn") {
    const periodLabel =
      hours24 < 5
        ? "রাত"
        : hours24 < 12
          ? "সকাল"
          : hours24 < 16
            ? "দুপুর"
            : hours24 < 19
              ? "বিকাল"
              : "রাত";
    const monthName = BN_MONTHS[monthIdx] ?? BN_MONTHS[0];
    return `${toBengaliDigits(day)} ${monthName}, ${periodLabel} ${toBengaliDigits(periodHour)}:${toBengaliDigits(minutes)}`;
  }

  const amPm = hours24 >= 12 ? "PM" : "AM";
  const monthName = EN_MONTHS[monthIdx] ?? EN_MONTHS[0];
  return `${monthName} ${day}, ${periodHour}:${minutes} ${amPm}`;
}

function getCategoryText(
  category: ItemCategory | undefined,
  locale: Locale,
): string {
  const dict = DICTIONARIES[locale];
  if (category && dict.common.categories[category]) {
    return dict.common.categories[category];
  }
  return locale === "bn" ? "ত্রাণ সামগ্রী" : "relief supplies";
}

function getStatusText(status: string | undefined, locale: Locale): string {
  const dict = DICTIONARIES[locale];
  if (status && status in dict.common.status) {
    return dict.common.status[status as keyof typeof dict.common.status];
  }
  return locale === "bn" ? "পরিকল্পিত" : "planned";
}

function getRoleText(role: UserRole | undefined, locale: Locale): string {
  const dict = DICTIONARIES[locale];
  if (role && dict.common.roles[role]) {
    return dict.common.roles[role];
  }
  return locale === "bn" ? "সদস্য" : "member";
}

/** Builds a human-readable bilingual title and narrator sentence for any audit event. */
export function narrateActivity(
  entry: ActivityLogItem,
  locale: Locale,
): NarratedActivity {
  const dict = DICTIONARIES[locale];
  const m = entry.metadata ?? {};
  const actor = entry.actorName;
  const area =
    m.areaName ?? (locale === "bn" ? "নির্বাচিত এলাকা" : "selected area");
  const districtSuffix = m.district ? ` (${m.district})` : "";
  const category = getCategoryText(m.itemCategory, locale);
  const qtyText =
    typeof m.quantity === "number"
      ? formatNumber(m.quantity, locale)
      : formatNumber(0, locale);
  const hhText =
    typeof m.householdsReached === "number"
      ? formatNumber(m.householdsReached, locale)
      : formatNumber(0, locale);
  const orgName =
    m.targetOrgName ??
    entry.orgName ??
    (locale === "bn" ? "পার্টনার সংস্থা" : "partner organization");

  const entityLabel =
    entry.entityType === "delivery"
      ? dict.activity.entityDelivery
      : entry.entityType === "exchange_post"
        ? dict.activity.entityExchange
        : entry.entityType === "area"
          ? dict.activity.entityArea
          : entry.entityType === "organization"
            ? dict.activity.entityOrganization
            : entry.entityType === "user"
              ? dict.activity.entityUser
              : dict.activity.entitySettings;

  if (locale === "bn") {
    switch (entry.action) {
      case "delivery_created": {
        const statusWord = m.status === "delivered" ? "সম্পন্ন" : "পরিকল্পিত";
        return {
          title: `নতুন ${statusWord} ডেলিভারি লগ`,
          sentence: `${actor} ${area}${districtSuffix} এলাকায় ${qtyText} ইউনিট ${category} (${hhText}টি পরিবারের জন্য) ${statusWord} ডেলিভারি হিসেবে লগ করেছেন।`,
          entityLabel,
          tone: m.status === "delivered" ? "success" : "accent",
        };
      }
      case "delivery_marked_delivered":
        return {
          title: "ডেলিভারি সম্পন্ন নিশ্চিত",
          sentence: `${actor} ${area}${districtSuffix} এলাকার ${qtyText} ইউনিট ${category} ডিসপ্যাচটি ডেলিভার্ড হিসেবে নিশ্চিত করেছেন।`,
          entityLabel,
          tone: "success",
        };
      case "delivery_updated":
        return {
          title: "ডেলিভারি তথ্য হালনাগাদ",
          sentence: `${actor} ${area}${districtSuffix} এলাকার ডেলিভারি রেকর্ড হালনাগাদ করেছেন (${qtyText} ইউনিট ${category}, স্ট্যাটাস: ${getStatusText(m.status, "bn")})।`,
          entityLabel,
          tone: "warning",
        };
      case "delivery_deleted":
        return {
          title: "ডেলিভারি রেকর্ড অপসারিত",
          sentence: `${actor} ${area}${districtSuffix} এলাকার ${qtyText} ইউনিট ${category} ডেলিভারি রেকর্ডটি মুছে ফেলেছেন।`,
          entityLabel,
          tone: "danger",
        };
      case "exchange_created": {
        const postLabel = m.postType === "request" ? "রিকোয়েস্ট" : "অফার";
        const locPart = m.areaName ? ` (${m.areaName})` : "";
        return {
          title: `নতুন এক্সচেঞ্জ ${postLabel}`,
          sentence: `${actor} রিসোর্স এক্সচেঞ্জ বোর্ডে ${qtyText} ইউনিট ${category}-এর ${postLabel} প্রকাশ করেছেন${locPart}।`,
          entityLabel,
          tone: "accent",
        };
      }
      case "exchange_claimed": {
        const ownerPart = m.ownerOrgName ? `${m.ownerOrgName}-এর ` : "";
        return {
          title: "এক্সচেঞ্জ পোস্ট ক্লেইম সম্পন্ন",
          sentence: `${actor} ${ownerPart}${qtyText} ইউনিট ${category} পোস্টটি ক্লেইম করেছেন।`,
          entityLabel,
          tone: "warning",
        };
      }
      case "exchange_fulfilled":
        return {
          title: "রিসোর্স হস্তান্তর সম্পন্ন",
          sentence: `${actor} ${qtyText} ইউনিট ${category}-এর এক্সচেঞ্জ পোস্টটি সম্পন্ন হিসেবে চিহ্নিত করেছেন।`,
          entityLabel,
          tone: "success",
        };
      case "exchange_updated":
        return {
          title: "এক্সচেঞ্জ পোস্ট হালনাগাদ",
          sentence: `${actor} ${qtyText} ইউনিট ${category}-এর এক্সচেঞ্জ পোস্টের তথ্য হালনাগাদ করেছেন (${getStatusText(m.status, "bn")})।`,
          entityLabel,
          tone: "warning",
        };
      case "exchange_deleted":
        return {
          title: "এক্সচেঞ্জ পোস্ট অপসারিত",
          sentence: `${actor} এক্সচেঞ্জ বোর্ড থেকে ${qtyText} ইউনিট ${category}-এর পোস্টটি মুছে ফেলেছেন।`,
          entityLabel,
          tone: "danger",
        };
      case "area_created": {
        const affected =
          typeof m.affectedHouseholds === "number"
            ? ` · ${formatNumber(m.affectedHouseholds, "bn")}টি ক্ষতিগ্রস্ত পরিবার`
            : "";
        return {
          title: "নতুন বন্যা এলাকা যুক্ত",
          sentence: `${actor} নতুন এলাকা হিসেবে ${area}${districtSuffix} যুক্ত করেছেন${affected}।`,
          entityLabel,
          tone: "success",
        };
      }
      case "area_updated":
        return {
          title: "এলাকার তথ্য হালনাগাদ",
          sentence: `${actor} ${area}${districtSuffix} এলাকার বিবরণ ও পরিবার সংখ্যা হালনাগাদ করেছেন।`,
          entityLabel,
          tone: "warning",
        };
      case "area_deleted":
        return {
          title: "এলাকা অপসারিত",
          sentence: `${actor} মনিটরিং তালিকা থেকে ${area}${districtSuffix} এলাকাটি সরিয়ে নিয়েছেন।`,
          entityLabel,
          tone: "danger",
        };
      case "org_created": {
        const typeSuffix = m.targetOrgType ? ` (${m.targetOrgType})` : "";
        return {
          title: "নতুন পার্টনার সংস্থা নিবন্ধিত",
          sentence: `${actor} নতুন সংস্থা হিসেবে ${orgName}${typeSuffix} যুক্ত করেছেন।`,
          entityLabel,
          tone: "success",
        };
      }
      case "org_updated":
        return {
          title: "সংস্থার তথ্য হালনাগাদ",
          sentence: `${actor} ${orgName} সংস্থার প্রোফাইল হালনাগাদ করেছেন।`,
          entityLabel,
          tone: "warning",
        };
      case "org_deleted":
        return {
          title: "সংস্থা অপসারিত",
          sentence: `${actor} প্ল্যাটফর্ম থেকে ${orgName} সংস্থাটি অপসারণ করেছেন।`,
          entityLabel,
          tone: "danger",
        };
      case "user_created": {
        const targetUser = m.targetUserName ?? "নতুন সদস্য";
        const targetRole = getRoleText(m.targetUserRole, "bn");
        return {
          title: "নতুন ইউজার অ্যাকাউন্ট তৈরি",
          sentence: `${actor} ${orgName}-এর ${targetRole} হিসেবে ${targetUser}-এর অ্যাকাউন্ট তৈরি করেছেন।`,
          entityLabel,
          tone: "success",
        };
      }
      case "user_updated": {
        const targetUser = m.targetUserName ?? "সদস্য";
        const targetRole = getRoleText(m.targetUserRole, "bn");
        return {
          title: "ইউজার অ্যাকাউন্ট হালনাগাদ",
          sentence: `${actor} ${targetUser}-এর ভূমিকা (${targetRole}) ও সংস্থার দায়িত্ব হালনাগাদ করেছেন।`,
          entityLabel,
          tone: "warning",
        };
      }
      case "user_deleted": {
        const targetUser = m.targetUserName ?? "সদস্য";
        return {
          title: "ইউজার অ্যাকাউন্ট অপসারিত",
          sentence: `${actor} ${targetUser}-এর প্ল্যাটফর্ম অ্যাকাউন্ট মুছে ফেলেছেন।`,
          entityLabel,
          tone: "danger",
        };
      }
      case "settings_updated": {
        const days =
          typeof m.coverageWindowDays === "number"
            ? formatNumber(m.coverageWindowDays, "bn")
            : formatNumber(7, "bn");
        const pct =
          typeof m.coveredThresholdPct === "number"
            ? formatNumber(m.coveredThresholdPct, "bn")
            : formatNumber(70, "bn");
        return {
          title: "কভারেজ নীতিমালা হালনাগাদ",
          sentence: `${actor} কভারেজ উইন্ডো ${days} দিন এবং কাভার্ড সীমা ≥${pct}% নির্ধারণ করেছেন।`,
          entityLabel,
          tone: "accent",
        };
      }
    }
  }

  // English narration
  switch (entry.action) {
    case "delivery_created": {
      const statusWord = m.status === "delivered" ? "completed" : "planned";
      return {
        title: `Logged ${statusWord} delivery`,
        sentence: `${actor} logged a ${statusWord} delivery of ${qtyText} ${category} reaching ${hhText} households in ${area}${districtSuffix}.`,
        entityLabel,
        tone: m.status === "delivered" ? "success" : "accent",
      };
    }
    case "delivery_marked_delivered":
      return {
        title: "Confirmed delivery arrival",
        sentence: `${actor} marked the ${qtyText} ${category} dispatch to ${area}${districtSuffix} as Delivered.`,
        entityLabel,
        tone: "success",
      };
    case "delivery_updated":
      return {
        title: "Updated delivery record",
        sentence: `${actor} updated the ${area}${districtSuffix} delivery (${qtyText} ${category}, status: ${getStatusText(m.status, "en")}).`,
        entityLabel,
        tone: "warning",
      };
    case "delivery_deleted":
      return {
        title: "Removed delivery record",
        sentence: `${actor} removed the ${qtyText} ${category} delivery entry for ${area}${districtSuffix}.`,
        entityLabel,
        tone: "danger",
      };
    case "exchange_created": {
      const postWord = m.postType === "request" ? "request" : "offer";
      const areaPart = m.areaName ? ` for ${m.areaName}` : "";
      return {
        title: `Published exchange ${postWord}`,
        sentence: `${actor} posted a resource ${postWord} of ${qtyText} ${category}${areaPart}.`,
        entityLabel,
        tone: "accent",
      };
    }
    case "exchange_claimed": {
      const ownerPart = m.ownerOrgName ? ` from ${m.ownerOrgName}` : "";
      return {
        title: "Claimed exchange post",
        sentence: `${actor} claimed ${qtyText} ${category}${ownerPart} on the Resource Exchange board.`,
        entityLabel,
        tone: "warning",
      };
    }
    case "exchange_fulfilled":
      return {
        title: "Fulfilled resource transfer",
        sentence: `${actor} marked the ${qtyText} ${category} exchange post as Fulfilled.`,
        entityLabel,
        tone: "success",
      };
    case "exchange_updated":
      return {
        title: "Updated exchange post",
        sentence: `${actor} updated the ${qtyText} ${category} exchange post (status: ${getStatusText(m.status, "en")}).`,
        entityLabel,
        tone: "warning",
      };
    case "exchange_deleted":
      return {
        title: "Removed exchange post",
        sentence: `${actor} removed the ${qtyText} ${category} post from the Resource Exchange board.`,
        entityLabel,
        tone: "danger",
      };
    case "area_created": {
      const affected =
        typeof m.affectedHouseholds === "number"
          ? ` (${formatNumber(m.affectedHouseholds, "en")} affected households)`
          : "";
      return {
        title: "Added flood area",
        sentence: `${actor} added ${area}${districtSuffix} to monitored flood zones${affected}.`,
        entityLabel,
        tone: "success",
      };
    }
    case "area_updated":
      return {
        title: "Updated flood area",
        sentence: `${actor} updated zone details and baseline households for ${area}${districtSuffix}.`,
        entityLabel,
        tone: "warning",
      };
    case "area_deleted":
      return {
        title: "Removed flood area",
        sentence: `${actor} removed ${area}${districtSuffix} from the monitored coverage grid.`,
        entityLabel,
        tone: "danger",
      };
    case "org_created": {
      const typePart = m.targetOrgType ? ` (${m.targetOrgType})` : "";
      return {
        title: "Registered partner organization",
        sentence: `${actor} onboarded ${orgName}${typePart} as an active relief partner.`,
        entityLabel,
        tone: "success",
      };
    }
    case "org_updated":
      return {
        title: "Updated organization",
        sentence: `${actor} updated profile details for ${orgName}.`,
        entityLabel,
        tone: "warning",
      };
    case "org_deleted":
      return {
        title: "Removed organization",
        sentence: `${actor} removed ${orgName} from the partner directory.`,
        entityLabel,
        tone: "danger",
      };
    case "user_created": {
      const targetUser = m.targetUserName ?? "member";
      const targetRole = getRoleText(m.targetUserRole, "en");
      return {
        title: "Provisioned user account",
        sentence: `${actor} created a ${targetRole} account for ${targetUser} (${orgName}).`,
        entityLabel,
        tone: "success",
      };
    }
    case "user_updated": {
      const targetUser = m.targetUserName ?? "member";
      const targetRole = getRoleText(m.targetUserRole, "en");
      return {
        title: "Updated user access",
        sentence: `${actor} updated ${targetUser}'s role (${targetRole}) and agency assignment.`,
        entityLabel,
        tone: "warning",
      };
    }
    case "user_deleted": {
      const targetUser = m.targetUserName ?? "member";
      return {
        title: "Removed user account",
        sentence: `${actor} deleted the user account for ${targetUser}.`,
        entityLabel,
        tone: "danger",
      };
    }
    case "settings_updated": {
      const days =
        typeof m.coverageWindowDays === "number"
          ? formatNumber(m.coverageWindowDays, "en")
          : "7";
      const pct =
        typeof m.coveredThresholdPct === "number"
          ? formatNumber(m.coveredThresholdPct, "en")
          : "70";
      return {
        title: "Updated coverage rules",
        sentence: `${actor} set the rolling coverage window to ${days} days and covered threshold to ≥${pct}%.`,
        entityLabel,
        tone: "accent",
      };
    }
  }
}
