import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";

type StatTone = "primary" | "info" | "success" | "warning";

interface StatCardProps {
  label: string;
  value: string;
  numericValue?: number | null;
  format?: (value: number) => string;
  icon?: LucideIcon;
  tone?: StatTone;
}

const toneStyles: Record<
  StatTone,
  {
    hairline: string;
    iconBox: string;
  }
> = {
  primary: {
    hairline: "via-primary/50",
    iconBox: "border-primary/30 bg-primary/10 text-primary",
  },
  info: {
    hairline: "via-sky-400/50",
    iconBox: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  },
  success: {
    hairline: "via-emerald-400/50",
    iconBox: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  },
  warning: {
    hairline: "via-amber-400/50",
    iconBox: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  },
};

export function StatCard({
  label,
  value,
  numericValue,
  format,
  icon: Icon,
  tone = "primary",
}: StatCardProps) {
  const styles = toneStyles[tone];
  const hasNumericValue =
    typeof numericValue === "number" && Number.isFinite(numericValue);

  return (
    <article className="surface-elevated relative overflow-hidden rounded-2xl border border-border/80 p-5 shadow-lg transition-colors hover:border-primary/35">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${styles.hairline} to-transparent`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">{label}</h2>
          <p className="text-2xl font-bold tracking-tight break-words text-foreground tabular-nums">
            {hasNumericValue ? (
              <AnimatedNumber value={numericValue} format={format} />
            ) : (
              value
            )}
          </p>
        </div>

        {Icon && (
          <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${styles.iconBox}`}
          >
            <Icon className="size-5" />
          </span>
        )}
      </div>
    </article>
  );
}
