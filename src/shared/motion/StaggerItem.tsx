import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { EASE_OUT_EXPO, MOTION_DURATION } from "./presets";

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  distance?: number;
}

export function StaggerItem({
  children,
  className,
  distance = 14,
}: StaggerItemProps) {
  const reducedMotion = useReducedMotion();

  return (
    <m.div
      variants={{
        hidden: {
          opacity: 0,
          y: reducedMotion ? 0 : distance,
        },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: reducedMotion ? MOTION_DURATION.fast : MOTION_DURATION.base,
            ease: EASE_OUT_EXPO,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
