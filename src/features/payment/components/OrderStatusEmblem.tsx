import { AlertTriangle, Ban, LoaderCircle } from "lucide-react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/shared/motion/presets";

export type OrderStatusKind =
  | "pending"
  | "success"
  | "cancelled"
  | "failed"
  | "unknown";

const SPARK_OFFSETS = [
  { x: -34, y: -20 },
  { x: 34, y: -20 },
  { x: 0, y: -40 },
  { x: -36, y: 18 },
  { x: 36, y: 18 },
  { x: 0, y: 40 },
];

export function OrderStatusEmblem({ kind }: { kind: OrderStatusKind }) {
  const reducedMotion = Boolean(useReducedMotion());

  if (kind === "success") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex size-20 items-center justify-center"
      >
        {!reducedMotion && (
          <>
            <m.span
              initial={{ scale: 0.75, opacity: 0.55 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
              className="pointer-events-none absolute inset-0 rounded-full border border-emerald-400/50"
            />
            {SPARK_OFFSETS.map((spark, index) => (
              <m.span
                key={index}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0.9 }}
                animate={{
                  x: spark.x,
                  y: spark.y,
                  scale: [0, 1.15, 0],
                  opacity: [0, 0.95, 0],
                }}
                transition={{
                  duration: 0.65,
                  delay: 0.12 + index * 0.02,
                  ease: EASE_OUT_EXPO,
                }}
                className="pointer-events-none absolute size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgb(52_211_153_/_0.8)]"
              />
            ))}
          </>
        )}

        <m.div
          initial={reducedMotion ? { opacity: 0 } : { scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_SNAPPY}
          className="relative flex size-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-[0_0_28px_-6px_rgb(16_185_129_/_0.55)]"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="size-8"
          >
            <m.path
              d="M7 16.5L13.2 22.5L25 10"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT_EXPO }}
            />
          </svg>
        </m.div>
      </div>
    );
  }

  if (kind === "pending") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex size-20 items-center justify-center"
      >
        <div className="flex size-16 items-center justify-center rounded-full border border-primary/35 bg-primary/12 text-primary shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--primary)_55%,transparent)]">
          <LoaderCircle className="size-8 motion-safe:animate-spin" />
        </div>
      </div>
    );
  }

  if (kind === "failed") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex size-20 items-center justify-center"
      >
        <m.div
          initial={reducedMotion ? { opacity: 0 } : { scale: 0.85, opacity: 0 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { scale: 1, opacity: 1, x: [0, -5, 5, -3, 3, 0] }
          }
          transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
          className="flex size-16 items-center justify-center rounded-full border border-destructive/40 bg-destructive/15 text-destructive shadow-[0_0_24px_-6px_rgb(244_63_94_/_0.45)]"
        >
          <svg viewBox="0 0 32 32" fill="none" className="size-8">
            <m.path
              d="M10 10L22 22"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, delay: 0.1, ease: EASE_OUT_EXPO }}
            />
            <m.path
              d="M22 10L10 22"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, delay: 0.22, ease: EASE_OUT_EXPO }}
            />
          </svg>
        </m.div>
      </div>
    );
  }

  if (kind === "cancelled") {
    return (
      <div
        aria-hidden="true"
        className="relative mx-auto flex size-20 items-center justify-center"
      >
        <m.div
          initial={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SPRING_SNAPPY}
          className="flex size-16 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/12 text-amber-400 shadow-[0_0_24px_-6px_rgb(245_158_11_/_0.4)]"
        >
          <Ban className="size-8" />
        </m.div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex size-20 items-center justify-center"
    >
      <m.div
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={SPRING_SNAPPY}
        className="flex size-16 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/12 text-amber-400 shadow-[0_0_24px_-6px_rgb(245_158_11_/_0.4)]"
      >
        <AlertTriangle className="size-8" />
      </m.div>
    </div>
  );
}
