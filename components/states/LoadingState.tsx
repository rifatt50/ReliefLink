import { Skeleton, Spinner } from "@heroui/react";

interface LoadingStateProps {
  variant?: "page" | "cards" | "list" | "inline";
  label?: string;
}

interface PageHeaderSkeletonProps {
  showAction?: boolean;
  showMeta?: boolean;
}

export function PageHeaderSkeleton({
  showAction = false,
  showMeta = false,
}: PageHeaderSkeletonProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-separator/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex max-w-2xl flex-1 flex-col gap-2">
        <Skeleton className="h-8 w-64 max-w-full rounded-xl sm:h-9" />
        <Skeleton className="h-4 w-full max-w-xl rounded" />
        {showMeta ? <Skeleton className="mt-1 h-3.5 w-56 rounded" /> : null}
      </div>

      {showAction ? (
        <Skeleton className="h-10 w-36 shrink-0 rounded-xl" />
      ) : null}
    </div>
  );
}

export function LoadingState({
  variant = "page",
  label = "Loading data...",
}: LoadingStateProps) {
  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2.5 text-sm text-muted"
      >
        <Spinner size="sm" color="accent" />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={label}
        className="grid gap-4 sm:grid-cols-3 sm:gap-6"
      >
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
          >
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-3 w-4/5 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={label}
        className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-2/3 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="flex flex-col gap-6 sm:gap-8"
    >
      <PageHeaderSkeleton />

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5"
          >
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-8 w-20 rounded-lg" />
            <Skeleton className="h-3 w-3/4 rounded" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}
