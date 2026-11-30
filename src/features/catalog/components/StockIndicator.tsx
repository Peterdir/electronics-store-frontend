import type { VariantResponse } from "../types";

interface StockIndicatorProps {
  variant: VariantResponse | undefined;
}

export function StockIndicator({ variant }: StockIndicatorProps) {
  if (!variant || variant.stock <= 0) {
    return (
      <p
        role="status"
        className="inline-flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive"
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />
        Hết hàng
      </p>
    );
  }

  const isLow = variant.stock <= 5;

  return (
    <p
      role="status"
      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums ${
        isLow
          ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          isLow ? "bg-amber-400" : "bg-emerald-400"
        }`}
      />
      Còn {variant.stock} sản phẩm
    </p>
  );
}
