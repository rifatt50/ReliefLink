import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  bengaliSubtitle?: string;
  meta?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  bengaliSubtitle,
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <section className="flex flex-col gap-4 border-b border-separator/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 max-w-2xl flex-col gap-1.5">
        <h1 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl md:text-[1.85rem]">
          {title}
        </h1>
        {bengaliSubtitle ? (
          <p
            className="font-bengali text-base font-medium text-foreground/85"
            lang="bn"
          >
            {bengaliSubtitle}
          </p>
        ) : null}
        {description ? (
          <p className="text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
        {meta ? (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted">
            {meta}
          </div>
        ) : null}
      </div>

      {actions ? (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
          {actions}
        </div>
      ) : null}
    </section>
  );
}
