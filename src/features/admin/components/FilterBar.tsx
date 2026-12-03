import type { ReactNode } from "react";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Bộ lọc danh sách"
      className="surface-elevated flex flex-wrap items-end gap-4 rounded-2xl border border-border/80 p-4 shadow-md sm:p-5"
    >
      {children}
    </div>
  );
}
