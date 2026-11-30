import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "./presets";

interface AnimatedNumberProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
  duration?: number;
}

function defaultFormat(value: number) {
  return String(Math.round(value));
}

export function AnimatedNumber({
  value,
  format,
  className,
  duration = 0.45,
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const previousValueRef = useRef(value);
  const formatRef = useRef(format);

  useEffect(() => {
    formatRef.current = format;
  }, [format]);

  useEffect(() => {
    const node = spanRef.current;
    if (!node) return;

    const formatter = formatRef.current ?? defaultFormat;
    const from = previousValueRef.current;
    previousValueRef.current = value;

    if (reducedMotion || from === value || !Number.isFinite(from) || !Number.isFinite(value)) {
      node.textContent = formatter(value);
      return;
    }

    const controls = animate(from, value, {
      duration,
      ease: EASE_OUT_EXPO,
      onUpdate(latest) {
        if (spanRef.current) {
          spanRef.current.textContent = (formatRef.current ?? defaultFormat)(latest);
        }
      },
    });

    return () => controls.stop();
  }, [value, duration, reducedMotion]);

  const initialText = (format ?? defaultFormat)(value);

  return (
    <span ref={spanRef} className={className}>
      {initialText}
    </span>
  );
}
