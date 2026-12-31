import { Skeleton } from "@heroui/react";

interface AdminTableSkeletonProps {
  label?: string;
  showSecondaryAction?: boolean;
  rows?: number;
}

export function AdminTableSkeleton({
  label = "Loading administration data",
  showSecondaryAction = false,
  rows = 6,
}: AdminTableSkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6"
    >
      {/* Card Header + Toolbar */}
      <div className="flex flex-col gap-4 border-b border-separator/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <Skeleton className="h-3.5 w-72 max-w-full rounded" />
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <Skeleton className="h-10 w-full rounded-xl sm:w-64" />
          {showSecondaryAction ? (
            <Skeleton className="h-10 w-full rounded-xl sm:w-28" />
          ) : null}
          <Skeleton className="h-10 w-full rounded-xl sm:w-32" />
        </div>
      </div>

      {/* Table Header Strip + Rows */}
      <div className="mt-4 flex flex-col gap-2">
        <Skeleton className="h-10 w-full rounded-xl" />
        <div className="flex flex-col divide-y divide-separator/75">
          {Array.from({ length: rows }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="h-4 w-36 rounded sm:w-44" />
                <Skeleton className="hidden h-4 w-24 rounded sm:block" />
                <Skeleton className="hidden h-5 w-20 rounded-full md:block" />
                <Skeleton className="hidden h-4 w-24 rounded lg:block" />
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Skeleton className="h-8 w-14 rounded-lg" />
                <Skeleton className="h-8 w-16 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminExchangeSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading exchange moderation and coverage policy"
      className="flex flex-col gap-6"
    >
      {/* Top 2-Column Split: Coverage Policy + Exchange Overview */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-5 w-52 rounded-lg" />
              <Skeleton className="h-3.5 w-80 max-w-full rounded" />
            </div>
          </div>

          <Skeleton className="h-10 w-full rounded-2xl" />

          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <div className="flex gap-1.5">
                  {Array.from({ length: 4 }).map((__, pIdx) => (
                    <Skeleton key={pIdx} className="h-5 w-10 rounded-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 border-t border-separator/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Skeleton className="h-3.5 w-44 rounded" />
            <Skeleton className="h-9 w-full rounded-xl sm:w-40" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs sm:p-6 lg:col-span-5">
          <div className="flex items-start gap-3 border-b border-separator/80 pb-4">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-5 w-44 rounded-lg" />
              <Skeleton className="h-3.5 w-60 max-w-full rounded" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 rounded-2xl border border-border/75 bg-surface-secondary/45 p-3.5"
              >
                <Skeleton className="h-3.5 w-20 rounded" />
                <Skeleton className="h-7 w-10 rounded-lg" />
                <Skeleton className="h-3 w-16 rounded" />
              </div>
            ))}
          </div>

          <div className="border-t border-separator/80 pt-3.5">
            <Skeleton className="h-9 w-full rounded-xl" />
          </div>
        </div>
      </div>

      {/* Bottom Moderation Table */}
      <AdminTableSkeleton label="Loading exchange posts" rows={5} />
    </div>
  );
}

export function AdminActivitySkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading platform audit and activity log"
      className="flex flex-col gap-5 sm:gap-6"
    >
      {/* Section Heading */}
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-6 w-64 rounded-lg" />
        <Skeleton className="h-4 w-96 max-w-full rounded" />
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-secondary/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator/80 pb-3.5">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-6 w-44 rounded-full" />
            <Skeleton className="h-3.5 w-32 rounded" />
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Skeleton className="h-8 flex-1 rounded-full sm:w-56" />
            <Skeleton className="h-8 w-24 rounded-xl" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>

      {/* Organization-Grouped Audit Cards */}
      {Array.from({ length: 2 }).map((_, groupIdx) => (
        <div
          key={groupIdx}
          className="rounded-2xl border border-border bg-surface shadow-2xs"
        >
          <div className="flex flex-col gap-3 border-b border-separator/80 bg-surface-secondary/45 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="h-3 w-64 max-w-full rounded" />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-8 w-24 rounded-xl" />
            </div>
          </div>

          <div className="flex flex-col divide-y divide-separator/80 p-4 sm:px-6">
            {Array.from({ length: 3 }).map((__, rowIdx) => (
              <div
                key={rowIdx}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                      <Skeleton className="h-4 w-28 rounded" />
                      <Skeleton className="h-5 w-20 rounded-full" />
                      <Skeleton className="h-5 w-28 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-80 max-w-full rounded" />
                  </div>
                </div>
                <Skeleton className="h-3.5 w-32 shrink-0 rounded" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
