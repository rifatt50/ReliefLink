import { Skeleton } from "@heroui/react";

export default function LoginLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading partner sign-in portal"
      className="mx-auto flex w-full max-w-5xl flex-col justify-center py-2 sm:py-6"
    >
      <div className="grid overflow-hidden rounded-3xl border border-border bg-surface shadow-sm lg:grid-cols-12">
        {/* Left Form Panel Skeleton */}
        <div className="flex flex-col justify-between gap-8 bg-surface-secondary/60 p-6 sm:p-10 lg:col-span-7">
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-xl" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-56 rounded-xl sm:h-9" />
              <Skeleton className="h-4 w-full max-w-md rounded" />
              <Skeleton className="h-4 w-4/5 max-w-sm rounded" />
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3.5 w-36 rounded" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3.5 w-20 rounded" />
                  <Skeleton className="h-4 w-12 rounded" />
                </div>
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
              <Skeleton className="mt-1 h-11 w-full rounded-xl" />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-separator/80 pt-5">
            <Skeleton className="h-3.5 w-48 rounded" />
            <Skeleton className="h-3.5 w-24 rounded" />
          </div>
        </div>

        {/* Right Quick-Access Role Cards Skeleton */}
        <div className="flex flex-col justify-between gap-6 border-t border-separator bg-surface p-6 sm:p-8 lg:col-span-5 lg:border-s lg:border-t-0">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-40 rounded" />
              <Skeleton className="h-6 w-44 rounded-lg" />
              <Skeleton className="h-3.5 w-full rounded" />
            </div>

            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-surface p-3.5"
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="size-8 rounded-full" />
                      <div className="flex flex-col gap-1.5">
                        <Skeleton className="h-3.5 w-28 rounded" />
                        <Skeleton className="h-3 w-36 rounded" />
                      </div>
                    </div>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-separator/70 pt-2">
                    <Skeleton className="h-3 w-40 rounded" />
                    <Skeleton className="h-3 w-16 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-separator pt-4">
            <Skeleton className="h-3.5 w-52 rounded" />
            <Skeleton className="h-3 w-64 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
