import { Skeleton } from "@heroui/react";
import { PageHeaderSkeleton } from "@/components/states/LoadingState";

export default function ActivityLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading activity log"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton />

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-secondary/70 p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-44 rounded-full" />
          <Skeleton className="h-4 w-32 rounded" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>

      <div className="flex flex-col divide-y divide-separator rounded-2xl border border-border bg-surface p-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-start justify-between gap-4 py-4 first:pt-1 last:pb-1"
          >
            <div className="flex items-start gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-72 max-w-full rounded" />
              </div>
            </div>
            <Skeleton className="h-4 w-24 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
