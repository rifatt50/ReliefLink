import { Skeleton } from "@heroui/react";

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading workspace dashboard"
      className="flex flex-col gap-6 sm:gap-8"
    >
      {/* Welcome Card Skeleton */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2.5">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-44 rounded-full" />
              </div>
              <Skeleton className="h-8 w-56 rounded-xl" />
              <Skeleton className="h-4 w-80 max-w-full rounded" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Skeleton className="h-10 w-36 rounded-xl" />
            <Skeleton className="h-10 w-40 rounded-xl" />
          </div>
        </div>
      </div>

      {/* 4-Card KPI Strip Skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg" />
            <Skeleton className="h-3.5 w-36 rounded" />
          </div>
        ))}
      </div>

      {/* Recharts Visual Analytics Row Skeleton */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:col-span-5">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-24 rounded" />
              <Skeleton className="h-5 w-40 rounded-lg" />
              <Skeleton className="h-3 w-48 rounded" />
            </div>
            <Skeleton className="size-9 rounded-xl" />
          </div>
          <div className="mx-auto flex h-[220px] items-center justify-center">
            <Skeleton className="size-44 rounded-full" />
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-separator/80 pt-3.5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-14 rounded-xl" />
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:col-span-7">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-28 rounded" />
              <Skeleton className="h-5 w-48 rounded-lg" />
              <Skeleton className="h-3 w-56 rounded" />
            </div>
            <Skeleton className="size-9 rounded-xl" />
          </div>
          <Skeleton className="h-[240px] w-full rounded-xl" />
        </div>
      </div>

      {/* Operational Split Row Skeleton */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:col-span-7">
          <Skeleton className="h-5 w-48 rounded-lg" />
          <div className="flex flex-col divide-y divide-separator/80">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-full" />
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-40 rounded" />
                    <Skeleton className="h-3 w-48 rounded" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:col-span-5">
          <Skeleton className="h-5 w-44 rounded-lg" />
          <div className="flex flex-col divide-y divide-separator/80">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-36 rounded" />
                  <Skeleton className="h-3 w-28 rounded" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
