import { Skeleton } from "@heroui/react";
import { PageHeaderSkeleton } from "@/components/states/LoadingState";

export default function ExchangeLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading resource exchange board"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton />

      {/* Post Form Skeleton */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <Skeleton className="h-3.5 w-full max-w-lg rounded" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>

        <Skeleton className="h-10 w-44 rounded-xl" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="grid gap-4 rounded-2xl border border-border bg-surface-secondary/70 p-5 sm:grid-cols-2 lg:grid-cols-3 lg:items-end">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div key={idx} className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-24 rounded" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ))}
        <Skeleton className="h-4 w-32 rounded lg:justify-self-end" />
      </div>

      {/* Exchange Cards Grid Skeleton */}
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-5 w-40 rounded-lg" />
                <Skeleton className="h-3.5 w-32 rounded" />
              </div>
              <div className="flex gap-1.5">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-4 w-4/5 rounded" />
            <Skeleton className="h-3.5 w-2/3 rounded" />
            <Skeleton className="h-8 w-28 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
