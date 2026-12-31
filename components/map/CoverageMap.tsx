"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@heroui/react";
import type { AreaCoverageDetail } from "@/lib/domain/types";

export function MapCanvasSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading coverage map"
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-surface-secondary p-3"
    >
      <Skeleton className="absolute inset-0 h-full w-full rounded-none" />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 rounded-xl border border-border/70 bg-surface/85 p-1.5 backdrop-blur-xs">
          <Skeleton className="size-6 rounded-md" />
          <Skeleton className="size-6 rounded-md" />
        </div>
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2">
        <Skeleton className="hidden h-6 w-52 rounded-full sm:block" />
        <Skeleton className="h-4 w-28 rounded" />
      </div>
    </div>
  );
}

const CoverageMapCanvas = dynamic(
  () =>
    import("@/components/map/CoverageMapCanvas").then(
      (mod) => mod.CoverageMapCanvas,
    ),
  {
    ssr: false,
    loading: () => <MapCanvasSkeleton />,
  },
);

interface CoverageMapProps {
  areas: AreaCoverageDetail[];
  selectedAreaId?: string | null;
  focusSignal?: number;
  visibilityKey?: string;
  onSelectArea?: (areaId: string) => void;
  onClearSelection?: () => void;
  heightClass?: string;
  borderless?: boolean;
}

export function CoverageMap({
  areas,
  selectedAreaId,
  focusSignal = 0,
  visibilityKey = "visible",
  onSelectArea,
  onClearSelection,
  heightClass = "h-[420px]",
  borderless = false,
}: CoverageMapProps) {
  return (
    <div
      className={`relative w-full overflow-hidden bg-surface-secondary ${
        borderless ? "" : "rounded-2xl border border-border shadow-2xs"
      } ${heightClass}`}
    >
      <CoverageMapCanvas
        areas={areas}
        borderless
        focusSignal={focusSignal}
        heightClass="h-full"
        selectedAreaId={selectedAreaId}
        visibilityKey={visibilityKey}
        onClearSelection={onClearSelection}
        onSelectArea={onSelectArea}
      />
    </div>
  );
}
