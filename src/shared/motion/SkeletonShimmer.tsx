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
        "flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card",
        className,
      )}
    >
      <SkeletonBlock className="aspect-square w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <SkeletonBlock className="h-3.5 w-20" />
        <SkeletonBlock className="h-5 w-4/5" />
        <SkeletonBlock className="h-5 w-3/5" />
        <SkeletonBlock className="mt-auto h-6 w-28 pt-2" />
        <div className="flex gap-2 pt-1">
          <SkeletonBlock className="h-9 w-24 rounded-xl" />
          <SkeletonBlock className="h-9 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
