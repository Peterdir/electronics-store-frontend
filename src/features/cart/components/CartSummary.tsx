import { AlertCircle, ArrowRight, ShieldCheck, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";
import { useCartMerge } from "../cartMerge.store";
import { useGuestCart } from "../guestCart.store";

export function CartSummary({
  totalItems,
  totalPrice,
  hasIssues,
  disabled,
  onClear,
}: {
  totalItems: number;
  totalPrice: number;
  hasIssues: boolean;
  disabled: boolean;
  onClear: () => void;
}) {
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id);
  const attempts = useCartMerge((state) => state.attempts);
  const guestItems = useGuestCart((state) => state.items);

  const needsMergeReview =
    Boolean(userId) &&
    attempts.some(
      (attempt) =>
        attempt.userId === userId &&
        guestItems.some((item) => item.variantId === attempt.variantId),
    );

  const canCheckout =
    totalItems > 0 &&
    !hasIssues &&
    !disabled &&
    !needsMergeReview &&
    (!token || (Boolean(userId) && !isExpired(token)));

  return (
    <aside className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-border/80 p-5 lg:sticky lg:top-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/40 via-primary/15 to-transparent"
      />

      <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
        Tóm tắt giỏ hàng
      </h2>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Tổng số lượng</span>
          <span className="font-semibold tabular-nums text-foreground">
            {totalItems} sản phẩm
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Vận chuyển</span>
          <span className="text-xs text-muted-foreground">
            Tính ở bước thanh toán
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2 border-t border-border/70 pt-3">
          <span className="font-medium text-foreground">Tạm tính</span>
          <AnimatedNumber
            value={totalPrice}
            format={formatVND}
            className="text-xl font-bold tabular-nums text-primary"
          />
        </div>
      </div>

      {hasIssues && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Hãy xử lý sản phẩm hết hoặc thiếu hàng trước khi thanh toán.
          </span>
        </p>
      )}

      {needsMergeReview && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Hãy đối chiếu sản phẩm đang chờ đồng bộ trước khi thanh toán.
          </span>
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        {canCheckout ? (
          <Link
            to="/checkout?source=cart"
            state={{ startedUserId: token ? userId : null }}
            className="btn-sheen group flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_8px_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)] transition-all duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>Tiến hành thanh toán</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground opacity-50"
          >
            <span>Tiến hành thanh toán</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-background/50 px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          <span>Xóa tất cả</span>
        </button>
      </div>

      <p className="flex items-center justify-center gap-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="size-3.5 text-primary" />
        <span>Thanh toán an toàn • Bảo hành chính hãng</span>
      </p>
    </aside>
  );
}
