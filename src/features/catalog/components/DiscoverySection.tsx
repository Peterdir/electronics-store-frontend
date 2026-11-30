import type { ReactNode } from "react";

interface DiscoverySectionProps {
  title: string;
  loadingText: string;
  emptyText: string;
  tiles: ReactNode[] | undefined;
}

export function DiscoverySection({ title, loadingText, emptyText, tiles }: DiscoverySectionProps) {
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {tiles === undefined && <span role="status" className="sr-only">{loadingText}</span>}
      {tiles?.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {tiles ?? ["", "", "hidden sm:block", "hidden md:block", "hidden lg:block", "hidden lg:block"].map((visibility, column) => (
            <div key={column} aria-hidden="true" className={`${visibility} rounded-xl border border-border bg-background/50 p-3`}>
              <div className="aspect-square rounded-lg bg-muted" />
              <div className="mt-3 flex h-10 justify-center">
                <div className="mt-1 h-3 w-2/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
