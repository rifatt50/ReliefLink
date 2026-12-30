import { Skeleton } from "@heroui/react";
import { PageHeaderSkeleton } from "@/components/states/LoadingState";

export default function DeliveriesLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading deliveries workspace"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton />

      {/* Delivery Form Card Skeleton */}
      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-secondary/70 p-6">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <Skeleton className="h-3.5 w-full max-w-xl rounded" />
        </div>

        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24 rounded" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>

        <Skeleton className="h-10 w-full rounded-xl" />
      </div>

      {/* Deliveries Table Card Skeleton */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-44 rounded-lg" />
          <Skeleton className="h-4 w-24 rounded" />
        </div>

        <div className="flex flex-col divide-y divide-separator">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5"
            >
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-44 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-4 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
