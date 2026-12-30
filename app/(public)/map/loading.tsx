import { Skeleton } from "@heroui/react";
import { PageHeaderSkeleton } from "@/components/states/LoadingState";

export default function CoverageMapLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading coverage map and area list"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton showAction showMeta />

      {/* Filter Bar Skeleton */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-secondary/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator/80 pb-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-28 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <Skeleton className="h-4 w-32 rounded" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>

      {/* Map + Area List Split Skeleton */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-3.5 lg:col-span-7">
          <div className="relative flex h-[460px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-secondary p-3 shadow-2xs sm:h-[540px]">
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col gap-1 rounded-xl border border-border/70 bg-surface/85 p-1.5 backdrop-blur-xs">
                <Skeleton className="size-6 rounded-md" />
                <Skeleton className="size-6 rounded-md" />
              </div>
              <Skeleton className="h-8 w-28 rounded-xl" />
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <Skeleton className="hidden h-6 w-52 rounded-full sm:block" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface px-4 py-3 shadow-2xs">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-4 w-36 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-full" />
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-5 w-44 rounded-lg" />
                  <Skeleton className="h-3.5 w-28 rounded" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-40 rounded" />
                <Skeleton className="h-3.5 w-16 rounded" />
              </div>
              <Skeleton className="h-3.5 w-3/4 rounded" />
              <Skeleton className="h-8 w-28 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
