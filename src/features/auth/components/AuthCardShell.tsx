import type { ReactNode } from "react";
import { PageTransition } from "@/shared/motion/PageTransition";

interface AuthCardShellProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function AuthCardShell({
  icon,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = "max-w-md",
}: AuthCardShellProps) {
  return (
    <PageTransition>
      <div className="relative isolate flex min-h-[calc(100vh-14rem)] items-center justify-center py-6 sm:py-10">
        <div
          aria-hidden="true"
          className="tech-grid-bg pointer-events-none absolute inset-0 -z-10 opacity-65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 35%, rgb(103 232 249 / 0.1), transparent 70%), " +
              "radial-gradient(ellipse 40% 40% at 65% 65%, rgb(167 139 250 / 0.08), transparent 70%)",
          }}
        />

        <section
          className={`surface-elevated relative mx-auto w-full ${maxWidthClass} overflow-hidden rounded-2xl border border-border/80 p-6 text-card-foreground shadow-2xl sm:p-8`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />

          <div className="space-y-2.5">
            <span className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]">
              {icon}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm leading-6 text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 border-t border-border/60 pt-5 text-sm text-muted-foreground">
              {footer}
            </div>
          )}
        </section>
      </div>
    </PageTransition>
  );
}
