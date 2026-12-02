import { AlertCircle } from "lucide-react";
import type { CartRow } from "../cartView.types";

export function CartIssueBanner({ row }: { row: CartRow }) {
  if (!row.issue) return null;

  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
    >
      <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
      <span>
        {row.stock === 0
          ? "Sản phẩm đã hết hàng. Hãy xóa khỏi giỏ."
          : `Chỉ còn ${row.stock} sản phẩm. Hãy giảm số lượng.`}
      </span>
    </p>
  );
}
