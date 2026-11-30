import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { VIEWPORT_ONCE } from "./presets";

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerChildren?: number;
  delayChildren?: number;
  inView?: boolean;
}

export function StaggerGroup({
  children,
  className,
  staggerChildren = 0.045,
  delayChildren = 0,
  inView = true,
}: StaggerGroupProps) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };

  if (inView) {
    return (
      <m.div
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        variants={variants}
        className={className}
      >
        {children}
      </m.div>
    );
  }

  return (
    <m.div
      initial="hidden"
      animate="visible"
      variants={variants}
      className={className}
    >
      {children}
    </m.div>
  );
}
