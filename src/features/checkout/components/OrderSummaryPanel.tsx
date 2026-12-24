import { ShieldCheck } from "lucide-react";
import { formatVND } from "@/lib/format";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";

interface Props {
  subtotal: number;
  shippingFee: number;
  discountAmount?: number;
  couponCode?: string;
  isReserved?: boolean;
  isQuoting?: boolean;
}

export function OrderSummaryPanel({
  subtotal,
  shippingFee,
  discountAmount = 0,
  couponCode,
  isReserved = false,
  isQuoting = false,
}: Props) {
  const appliedDiscount = Math.min(Math.max(0, discountAmount), subtotal);
  const totalBeforeDiscount = subtotal + shippingFee;
  const estimatedTotal = Math.max(0, subtotal - appliedDiscount) + shippingFee;

  return (
    <section className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-border/80 p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/40 via-primary/15 to-transparent"
      />

      <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
        Tổng tiền tạm tính
      </h2>

      <dl className="space-y-2.5 text-sm tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Tiền hàng</dt>
          <dd className="font-medium text-foreground">{formatVND(subtotal)}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">Phí giao hàng</dt>
          <dd className="font-medium text-foreground">
            <AnimatedNumber value={shippingFee} format={formatVND} />
          </dd>
        </div>

        {appliedDiscount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <dt className="wrap-anywhere text-muted-foreground">
              Giảm giá{couponCode ? ` (${couponCode})` : ""}
            </dt>
            <dd className="font-semibold text-emerald-400">
              −<AnimatedNumber value={appliedDiscount} format={formatVND} />
            </dd>
          </div>
        )}

        <div className="flex items-baseline justify-between gap-4 border-t border-border/70 pt-3">
          <dt className="font-semibold text-foreground">Tổng tạm tính</dt>
          <dd
            className="text-right"
            aria-live="polite"
          >
            {appliedDiscount > 0 && (
              <span className="mr-2 text-xs font-medium text-muted-foreground line-through">
                {formatVND(totalBeforeDiscount)}
              </span>
            )}
            <AnimatedNumber
              value={estimatedTotal}
              format={formatVND}
              className="text-xl font-bold text-primary"
            />
          </dd>
        </div>
      </dl>

      <p className="flex items-start gap-2 border-t border-border/60 pt-3 text-xs leading-5 text-muted-foreground">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-primary"
        />
        <span>
          {isQuoting
            ? "Đang cập nhật báo giá từ máy chủ..."
            : isReserved
              ? "Sản phẩm đã được giữ chỗ và đơn giá đã được máy chủ xác nhận cho phiên thanh toán này."
              : appliedDiscount > 0
                ? "Tổng tạm tính đã bao gồm ưu đãi dự kiến từ mã giảm giá. Giá, tồn kho và mã giảm giá sẽ được hệ thống xác nhận lại khi đặt hàng."
                : "Giá, tồn kho và mã giảm giá sẽ được hệ thống kiểm tra khi đặt hàng. Số tiền xác nhận lấy từ kết quả tạo đơn."}
        </span>
      </p>
    </section>
  );
}
