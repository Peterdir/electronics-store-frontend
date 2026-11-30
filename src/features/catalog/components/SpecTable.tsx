import { ListChecks } from "lucide-react";
import { Reveal } from "@/shared/motion/Reveal";
import type { Attributes } from "@/shared/types/common";

interface SpecTableProps {
  specification: Attributes | null;
}

export function SpecTable({ specification }: SpecTableProps) {
  const entries = Object.entries(specification ?? {});

  return (
    <Reveal direction="up" distance={14}>
      <section
        className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6"
        aria-labelledby="spec-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
        />

        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
            <ListChecks aria-hidden="true" className="size-4" />
          </span>
          <h2 id="spec-heading" className="text-lg font-semibold tracking-tight sm:text-xl">
            Thông số kỹ thuật
          </h2>
          {entries.length > 0 && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              {entries.length}
            </span>
          )}
        </div>

        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có thông số kỹ thuật.
          </p>
        ) : (
          <dl className="overflow-hidden rounded-xl border border-border/70">
            {entries.map(([label, value]) => (
              <div
                key={label}
                className="grid gap-1 border-b border-border/60 px-4 py-3 text-sm transition-colors last:border-b-0 odd:bg-background/40 even:bg-muted/20 hover:bg-accent/30 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="font-medium text-muted-foreground">{label}</dt>
                <dd className="font-medium text-foreground sm:col-span-2">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </Reveal>
  );
}
