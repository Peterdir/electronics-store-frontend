import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Reveal, StaggerGroup } from "@/shared/motion";

interface DiscoverySectionProps {
  title: string;
  icon?: ReactNode;
  count?: number;
  actionTo?: string;
  actionLabel?: string;
  loadingText: string;
  emptyText: string;
  tiles: ReactNode[] | undefined;
}

const skeletonVisibility = [
  "",
  "",
  "hidden sm:block",
  "hidden md:block",
  "hidden lg:block",
  "hidden lg:block",
];

export function DiscoverySection({
  title,
  icon,
  count,
  actionTo,
  actionLabel,
  loadingText,
  emptyText,
  tiles,
}: DiscoverySectionProps) {
  return (
    <Reveal direction="up" distance={14}>
      <section className="surface-elevated relative overflow-hidden rounded-2xl border border-border/80 p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
        />

        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {icon && (
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                {icon}
              </span>
            )}
            <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {title}
            </h2>
            {count !== undefined && count > 0 && (
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                {count}
              </span>
            )}
          </div>

          {actionTo && actionLabel && (
            <Link
              to={actionTo}
              className="group inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-ring"
            >
              {actionLabel}
              <ArrowRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          )}
        </div>

        {tiles === undefined && (
          <span role="status" className="sr-only">
            {loadingText}
          </span>
        )}

        {tiles?.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : tiles === undefined ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {skeletonVisibility.map((visibility, column) => (
              <div
                key={column}
                aria-hidden="true"
                className={`${visibility} rounded-xl border border-border/70 bg-background/50 p-3`}
              >
                <div className="shimmer-skeleton mx-auto aspect-square w-full max-w-20 rounded-lg sm:max-w-24" />
                <div className="mt-2.5 space-y-2">
                  <div className="shimmer-skeleton mx-auto h-5 w-2/3 rounded" />
                  <div className="shimmer-skeleton mx-auto h-3 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <StaggerGroup
            inView
            staggerChildren={0.035}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          >
            {tiles}
          </StaggerGroup>
        )}
      </section>
    </Reveal>
  );
}
