import { Skeleton } from "@heroui/react";
import { PageHeaderSkeleton } from "@/components/states/LoadingState";

export default function DocsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading platform documentation"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton showAction />

      {/* Mobile / Tablet Sticky Pill Strip Skeleton */}
      <div className="flex items-center gap-2 overflow-hidden border-b border-separator/80 pb-3 lg:hidden">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton
            key={idx}
            className="h-8 w-28 shrink-0 rounded-full"
          />
        ))}
      </div>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Desktop Sticky Left TOC Skeleton */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-2xs">
            <Skeleton className="h-5 w-28 rounded" />
            <div className="flex flex-col gap-2 border-t border-separator/80 pt-3">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-9 w-full rounded-xl" />
              ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-separator/80 pt-3">
              <Skeleton className="h-9 w-full rounded-xl" />
              <Skeleton className="h-9 w-full rounded-xl" />
            </div>
          </div>
        </aside>

        {/* Main Content Stream Skeleton */}
        <div className="flex min-w-0 flex-col gap-7 lg:col-span-9">
          <Skeleton className="h-12 w-full rounded-2xl" />

          {Array.from({ length: 4 }).map((_, cardIdx) => (
            <div
              key={cardIdx}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-2xs sm:p-6"
            >
              <div className="flex items-center gap-3 border-b border-separator/80 pb-4">
                <Skeleton className="size-10 shrink-0 rounded-xl" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-5 w-52 max-w-full rounded-lg" />
                  <Skeleton className="h-3.5 w-80 max-w-full rounded" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-24 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </div>
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
