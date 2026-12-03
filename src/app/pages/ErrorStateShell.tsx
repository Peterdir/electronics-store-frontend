import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SPRING_SNAPPY } from "@/shared/motion/presets";

type ErrorTone = "primary" | "warning" | "destructive";

interface ErrorStateShellProps {
  code?: string;
  badge: string;
  icon: ReactNode;
  tone?: ErrorTone;
  title: string;
  description: string;
  actions: ReactNode;
}

const toneStyles: Record<
  ErrorTone,
  {
    glow: string;
    hairline: string;
    iconBox: string;
    badge: string;
    code: string;
  }
> = {
  primary: {
    glow:
      "radial-gradient(ellipse 55% 45% at 50% 35%, rgb(103 232 249 / 0.12), transparent 70%), " +
      "radial-gradient(ellipse 40% 40% at 65% 65%, rgb(167 139 250 / 0.08), transparent 70%)",
    hairline: "via-primary/50",
    iconBox:
      "border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--primary)_60%,transparent)]",
    badge: "border-primary/30 bg-primary/10 text-primary",
    code: "from-primary via-cyan-200 to-violet-400",
  },
  warning: {
    glow:
      "radial-gradient(ellipse 55% 45% at 50% 35%, rgb(251 191 36 / 0.12), transparent 70%), " +
      "radial-gradient(ellipse 40% 40% at 65% 65%, rgb(167 139 250 / 0.08), transparent 70%)",
    hairline: "via-amber-400/50",
    iconBox:
      "border-amber-400/35 bg-amber-400/10 text-amber-300 shadow-[0_0_24px_-6px_rgb(251_191_36_/_0.45)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    code: "from-amber-300 via-amber-100 to-violet-400",
  },
  destructive: {
    glow:
      "radial-gradient(ellipse 55% 45% at 50% 35%, rgb(244 63 94 / 0.12), transparent 70%), " +
      "radial-gradient(ellipse 40% 40% at 65% 65%, rgb(167 139 250 / 0.08), transparent 70%)",
    hairline: "via-destructive/50",
    iconBox:
      "border-destructive/35 bg-destructive/10 text-destructive shadow-[0_0_24px_-6px_rgb(244_63_94_/_0.45)]",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    code: "from-rose-400 via-rose-200 to-violet-400",
  },
};

export function ErrorStateShell({
  code,
  badge,
  icon,
  tone = "primary",
  title,
  description,
  actions,
}: ErrorStateShellProps) {
  const styles = toneStyles[tone];

  return (
    <PageTransition>
      <main className="relative isolate mx-auto flex min-h-[calc(100vh-14rem)] w-full items-center justify-center overflow-hidden px-4 py-12">
        <div
          aria-hidden="true"
          className="tech-grid-bg pointer-events-none absolute inset-0 -z-10 opacity-65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ background: styles.glow }}
        />

        <section className="surface-elevated relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/80 p-7 text-center shadow-2xl sm:p-10">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${styles.hairline} to-transparent`}
          />

          <m.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING_SNAPPY}
            className={`mx-auto flex size-14 items-center justify-center rounded-2xl border ${styles.iconBox}`}
          >
            {icon}
          </m.div>

          {code && (
            <p
              aria-hidden="true"
              className={`mt-5 bg-gradient-to-br ${styles.code} bg-clip-text text-6xl font-bold tracking-tight tabular-nums text-transparent sm:text-7xl`}
            >
              {code}
            </p>
          )}

          <p
            className={`mt-4 inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${styles.badge}`}
          >
            {badge}
          </p>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>

          <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {actions}
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
