import { useRef, type ReactNode } from "react";
import { useInView } from "motion/react";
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
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, VIEWPORT_ONCE);
  const shouldShow = !inView || isInView;

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };

  return (
    <m.div
      ref={ref}
      initial="hidden"
      animate={shouldShow ? "visible" : "hidden"}
      variants={variants}
      className={className}
    >
      {children}
    </m.div>
  );
}
