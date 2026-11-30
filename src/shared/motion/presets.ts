export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const EASE_OUT_QUINT = [0.16, 1, 0.3, 1] as const;

export const MOTION_DURATION = {
  instant: 0.14,
  fast: 0.22,
  base: 0.36,
  slow: 0.55,
} as const;

export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 460,
  damping: 34,
  mass: 0.8,
} as const;

export const SPRING_GENTLE = {
  type: "spring",
  stiffness: 280,
  damping: 28,
  mass: 0.9,
} as const;

export const SPRING_INDICATOR = {
  type: "spring",
  stiffness: 420,
  damping: 32,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some",
} as const;
