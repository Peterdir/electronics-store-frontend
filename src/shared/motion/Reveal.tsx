import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { EASE_OUT_EXPO, MOTION_DURATION, VIEWPORT_ONCE } from "./presets";

type RevealDirection = "up" | "down" | "left" | "right" | "none";

interface RevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  distance?: number;
  delay?: number;
  duration?: number;
  inView?: boolean;
}

function getOffset(direction: RevealDirection, distance: number) {
  switch (direction) {
    case "up":
      return { x: 0, y: distance };
    case "down":
      return { x: 0, y: -distance };
    case "left":
      return { x: distance, y: 0 };
    case "right":
      return { x: -distance, y: 0 };
    case "none":
      return { x: 0, y: 0 };
  }
}

export function Reveal({
  children,
  className,
  direction = "up",
  distance = 16,
  delay = 0,
  duration = MOTION_DURATION.base,
  inView = true,
}: RevealProps) {
  const reducedMotion = useReducedMotion();
  const offset = reducedMotion ? { x: 0, y: 0 } : getOffset(direction, distance);
  const initial = { opacity: 0, ...offset };
  const target = { opacity: 1, x: 0, y: 0 };
  const transition = {
    duration: reducedMotion ? MOTION_DURATION.fast : duration,
    delay,
    ease: EASE_OUT_EXPO,
  };

  if (inView) {
    return (
      <m.div
        initial={initial}
        whileInView={target}
        viewport={VIEWPORT_ONCE}
        transition={transition}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <m.div
      initial={initial}
      animate={target}
      transition={transition}
      className={className}
    >
      {children}
    </m.div>
  );
}
