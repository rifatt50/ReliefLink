import { Skeleton } from "@heroui/react";

export default function PublicHomeLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading ReliefLink overview"
      className="flex flex-col gap-16 pb-8 sm:gap-24"
    >
      {/* 1. Hero Section Skeleton */}
      <section className="pt-4 pb-6 sm:pt-8 sm:pb-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Hero Column */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Skeleton className="h-6 w-48 rounded-full" />
              <Skeleton className="h-6 w-40 rounded-full" />
            </div>

            <div className="flex flex-col gap-3">
              <Skeleton className="h-11 w-11/12 rounded-xl sm:h-12" />
              <Skeleton className="h-11 w-4/5 rounded-xl sm:h-12" />
              <div className="mt-1 border-s-2 border-accent/40 ps-3">
                <Skeleton className="h-5 w-48 rounded-md" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-full max-w-lg rounded" />
              <Skeleton className="h-4 w-4/5 max-w-md rounded" />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-11 w-48 rounded-xl" />
              <Skeleton className="h-11 w-36 rounded-xl" />
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-separator/80 pt-5">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton
                      key={idx}
                      className="size-8 rounded-full ring-2 ring-background"
                    />
                  ))}
                </div>
                <Skeleton className="h-4 w-32 rounded" />
              </div>
              <Skeleton className="h-4 w-36 rounded" />
            </div>
          </div>

          {/* Right Hero Visual Column */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border/80 bg-surface-secondary">
              <Skeleton className="h-full w-full rounded-none" />
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-border/80 bg-surface/95 p-3.5 shadow-sm sm:inset-x-auto sm:left-4 sm:bottom-4 sm:w-64">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-3.5 w-16 rounded" />
                </div>
                <div className="mt-3 flex flex-col gap-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-3.5 w-20 rounded" />
                    <Skeleton className="h-3.5 w-14 rounded" />
                  </div>
                  <div className="flex justify-between">
                    <Skeleton className="h-3.5 w-24 rounded" />
                    <Skeleton className="h-3.5 w-14 rounded" />
                  </div>
                  <Skeleton className="mt-1 h-3 w-36 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Metrics Strip Skeleton */}
      <section className="overflow-hidden rounded-2xl border border-border/90 bg-surface/90 shadow-xs">
        <div className="grid grid-cols-1 divide-y divide-separator sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
          <div className="flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg" />
            <Skeleton className="h-3.5 w-36 rounded" />
          </div>

          <div className="flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-32 rounded" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-24 rounded-lg" />
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="h-3 w-8 rounded" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-12 rounded-lg" />
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="size-4 rounded" />
            </div>
            <Skeleton className="h-8 w-10 rounded-lg" />
            <Skeleton className="h-3.5 w-40 rounded" />
          </div>
        </div>
      </section>

      {/* 3. Live Situation Map & Priority Uncovered Queue Skeleton */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-40 rounded" />
            <Skeleton className="h-8 w-80 max-w-full rounded-xl" />
          </div>
          <Skeleton className="h-8 w-36 rounded-xl" />
        </div>

        <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col lg:col-span-7">
              <div className="relative h-[380px] w-full bg-surface-secondary sm:h-[440px]">
                <Skeleton className="h-full w-full rounded-none" />
              </div>
              <div className="flex flex-wrap items-center gap-4 border-t border-separator bg-surface-secondary/70 p-3">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-4 w-32 rounded-full" />
                <Skeleton className="h-4 w-28 rounded-full" />
                <Skeleton className="h-4 w-28 rounded-full" />
              </div>
            </div>

            <div className="flex flex-col border-t border-separator bg-surface lg:col-span-5 lg:border-s lg:border-t-0">
              <div className="flex items-center justify-between border-b border-separator px-5 py-4">
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <div className="flex flex-1 flex-col divide-y divide-separator p-4">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36 rounded" />
                      <Skeleton className="h-3 w-28 rounded" />
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <Skeleton className="h-3.5 w-20 rounded" />
                      <Skeleton className="h-3 w-16 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Participating Agencies & Bento Preview Skeleton */}
      <section className="flex flex-col gap-10">
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-48 rounded" />
            <Skeleton className="h-3.5 w-44 rounded" />
          </div>
          <div className="flex flex-wrap gap-2.5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/90 py-1.5 pe-4 ps-1.5"
              >
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-col gap-1">
                  <Skeleton className="h-3 w-28 rounded" />
                  <Skeleton className="h-2.5 w-16 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="min-h-[320px] overflow-hidden rounded-3xl border border-border bg-surface-secondary sm:min-h-[350px] md:col-span-7">
            <Skeleton className="h-full w-full rounded-none" />
          </div>

          <div className="flex flex-col rounded-3xl border border-border bg-surface p-6 md:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-28 rounded" />
                <Skeleton className="h-6 w-44 rounded-lg" />
                <Skeleton className="h-3 w-52 rounded" />
              </div>
              <Skeleton className="size-10 rounded-2xl" />
            </div>

            <div className="mt-5 flex flex-1 flex-col divide-y divide-separator/80">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2.5 py-4 first:pt-1 last:pb-1"
                >
                  <div className="flex items-end justify-between">
                    <Skeleton className="h-5 w-32 rounded" />
                    <Skeleton className="h-7 w-12 rounded-lg" />
                  </div>
                  <Skeleton className="h-2.5 w-full rounded-full" />
                  <div className="flex justify-between">
                    <Skeleton className="h-3 w-36 rounded" />
                    <Skeleton className="h-3 w-28 rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-separator/80 pt-3.5">
              <Skeleton className="h-3.5 w-40 rounded" />
              <Skeleton className="h-3.5 w-24 rounded" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
