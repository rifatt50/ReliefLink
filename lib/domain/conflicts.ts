import type {
  ConflictCheckResult,
  ConflictEntry,
  ConflictReason,
  CoverageStatus,
} from "./types";

export interface DetectConflictsInput {
  areaId: string;
  areaName: string;
  areaStatus: CoverageStatus;
  coveragePct: number;
  callerOrgId: string | null;
  plannedDeliveries: ConflictEntry[];
}

/**
 * Detects duplicate-relief risk (PRD F5):
 * triggers if the area is already Covered OR another organization already has a Planned delivery.
 */
export function detectDeliveryConflicts(
  input: DetectConflictsInput,
): ConflictCheckResult {
  const conflictingDeliveries = input.plannedDeliveries.filter((entry) =>
    input.callerOrgId ? entry.orgId !== input.callerOrgId : true,
  );

  const reasons: ConflictReason[] = [];
  if (input.areaStatus === "covered") {
    reasons.push("area_already_covered");
  }
  if (conflictingDeliveries.length > 0) {
    reasons.push("other_org_planned");
  }

  return {
    hasConflicts: reasons.length > 0,
    areaId: input.areaId,
    areaName: input.areaName,
    areaStatus: input.areaStatus,
    coveragePct: input.coveragePct,
    reasons,
    conflictingDeliveries,
  };
}
