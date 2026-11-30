import type { HTMLAttributes, PointerEvent, ReactNode } from "react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  as?: "div" | "article" | "section";
  elevated?: boolean;
}

export function SpotlightCard({
  children,
  as = "div",
  elevated = true,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    onPointerMove?.(event);
    if (event.pointerType !== "mouse") return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
    node.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`);
    node.dataset.spotlightActive = "true";
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    onPointerLeave?.(event);
    const node = cardRef.current;
    if (!node) return;
    delete node.dataset.spotlightActive;
  }

  const Tag = as;

  return (
    <Tag
      ref={(node) => {
        cardRef.current = node;
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "spotlight-card",
        elevated && "surface-elevated",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}
