import { cn } from "@/lib/utils";

interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("shimmer-skeleton rounded-lg", className)}
    />
  );
}

export function ProductCardSkeleton({ className }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-card",
        className,
      )}
    >
      <SkeletonBlock className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-3">
        <SkeletonBlock className="h-3 w-16" />
        <SkeletonBlock className="h-4 w-4/5" />
        <SkeletonBlock className="h-4 w-3/5" />
        <SkeletonBlock className="mt-auto h-5 w-24 pt-1" />
        <div className="mt-1 flex gap-1.5">
          <SkeletonBlock className="h-8 flex-1 rounded-lg" />
          <SkeletonBlock className="h-8 flex-1 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
