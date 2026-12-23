import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  Copy,
  Info,
  MapPin,
  Package,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useOrderItemProductLinks } from "@/features/orders/productLinks";
import { OrderStatusEmblem } from "@/features/payment/components/OrderStatusEmblem";
import { formatVND } from "@/lib/format";
import { qk } from "@/shared/api/queryKeys";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { StaggerGroup } from "@/shared/motion/StaggerGroup";
import { StaggerItem } from "@/shared/motion/StaggerItem";
import { isPositiveLongId } from "@/shared/types/common";
import { PaymentMethod, type PaymentStatus } from "@/shared/types/enums";
import { parseConfirmation, readConfirmation } from "../confirmation.storage";

const paymentStatusLabels: Record<PaymentStatus, string> = {
  UNPAID: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  PENDING_REFUND: "Đang chờ hoàn tiền",
  REFUNDED: "Đã hoàn tiền",
};

export function CheckoutSuccessPage() {
  const { orderId = "" } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id) ?? null;
  const validSession =
    userId === null ? !token : Boolean(token && !isExpired(token));

  const state: unknown = location.state;
  const navigation =
    typeof state === "object" && state !== null
      ? (state as Record<string, unknown>)
      : null;

  const confirmation = validSession
    ? parseConfirmation(navigation?.confirmation, orderId, userId) ??
      readConfirmation(orderId, userId)
    : null;
  const confirmedOrderId = confirmation?.order.orderId;
  const itemProductLinks = useOrderItemProductLinks(
    confirmation?.order.items ?? [],
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!confirmedOrderId || !userId || !token || isExpired(token)) return;

    void queryClient.refetchQueries({
      queryKey: [...qk.cart, userId],
      exact: true,
      type: "active",
    });
  }, [confirmedOrderId, userId, token, queryClient]);

  function copyOrderId(id: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }
    void navigator.clipboard.writeText(id).then(() => {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    });
  }

  if (!confirmation) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-xl">
          <div className="surface-elevated space-y-5 rounded-2xl border border-border/80 p-6 text-center sm:p-8">
            <OrderStatusEmblem kind="unknown" />
            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Thông tin xác nhận đơn hàng
              </h1>
              <p role="status" className="text-sm leading-6 text-muted-foreground">
                Không có thông tin xác nhận phù hợp với đơn hàng và phiên hiện
                tại. Điều này không có nghĩa đơn đã thất bại.
              </p>
            </div>
            <Link
              className="btn-sheen inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35)] transition-all duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
              to="/products"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const { order } = confirmation;
  return (
    <PageTransition>
      <section className="mx-auto max-w-3xl space-y-5">
        <div className="surface-elevated relative overflow-hidden rounded-2xl border border-emerald-500/25 p-6 text-center sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(16 185 129 / 0.12), transparent 70%)",
            }}
          />

          <OrderStatusEmblem kind="success" />

          <div className="mt-4 space-y-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Đặt hàng thành công
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground">
                <span>Mã đơn:</span>
                <strong className="break-all font-semibold tabular-nums text-foreground">
                  {order.orderId}
                </strong>
                <button
                  type="button"
                  onClick={() => copyOrderId(order.orderId)}
                  aria-label="Sao chép mã đơn"
                  title="Sao chép mã đơn"
                  className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {copied ? (
                    <Check aria-hidden="true" className="size-3.5 text-emerald-400" />
                  ) : (
                    <Copy aria-hidden="true" className="size-3.5" />
                  )}
                </button>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
              <span className="rounded-lg border border-border/80 bg-background/60 px-2.5 py-1 font-medium text-foreground">
                {order.paymentMethod === PaymentMethod.COD
                  ? "Thanh toán khi nhận hàng (COD)"
                  : "Thanh toán VNPay"}
              </span>
              <span className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 font-semibold text-primary">
                {paymentStatusLabels[order.paymentStatus]}
              </span>
            </div>

            {order.paymentMethod === PaymentMethod.VNPAY && (
              <p className="mx-auto max-w-lg text-xs leading-5 text-muted-foreground">
                Trạng thái trên được ghi nhận lúc tạo đơn. Kết quả thanh toán
                được xác nhận riêng khi quay về từ VNPay.
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              Đặt lúc{" "}
              {new Date(order.createdAt).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}
            </p>
          </div>
        </div>

        <StaggerGroup inView={false} staggerChildren={0.07} className="space-y-4">
          <StaggerItem>
            <section className="surface-elevated space-y-2.5 rounded-2xl border border-border/80 p-5 wrap-anywhere">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <MapPin aria-hidden="true" className="size-3.5" />
                </span>
                <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                  Thông tin nhận hàng
                </h2>
              </div>
              <p className="text-sm font-medium text-foreground">
                {order.recipientName} · {order.recipientPhone}
              </p>
              <p className="text-sm leading-6 text-muted-foreground">
                {order.shippingAddress}
              </p>
            </section>
          </StaggerItem>

          <StaggerItem>
            <section className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Package aria-hidden="true" className="size-3.5" />
                </span>
                <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                  Sản phẩm đã đặt
                </h2>
              </div>

              <ul className="divide-y divide-border/60">
                {order.items.map((item) => {
                  const productHref = itemProductLinks.get(item.id);
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5 wrap-anywhere">
                        {productHref ? (
                          <Link
                            to={productHref}
                            className="inline-block text-sm font-medium text-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {item.productName}
                          </Link>
                        ) : (
                          <p className="text-sm font-medium text-foreground">
                            {item.productName}
                          </p>
                        )}
                        <p className="text-xs tabular-nums text-muted-foreground">
                          {item.variantSku} · {item.quantity} ×{" "}
                          {formatVND(item.unitPrice)}
                        </p>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-foreground">
                        {formatVND(item.subtotal)}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <dl className="space-y-2 border-t border-border/70 pt-4 text-sm tabular-nums">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Tiền hàng</dt>
                  <dd className="font-medium text-foreground">
                    {formatVND(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Phí giao hàng</dt>
                  <dd className="font-medium text-foreground">
                    {formatVND(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                  <dt className="wrap-anywhere text-muted-foreground">
                    Giảm giá{order.couponCode ? ` (${order.couponCode})` : ""}
                  </dt>
                  <dd
                    className={
                      order.discountAmount > 0
                        ? "font-semibold text-emerald-400"
                        : "text-muted-foreground"
                    }
                  >
                    −{formatVND(order.discountAmount)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-3 text-base font-bold sm:text-lg">
                  <dt className="text-foreground">Tổng thanh toán</dt>
                  <dd className="text-primary">{formatVND(order.totalPrice)}</dd>
                </div>
              </dl>
            </section>
          </StaggerItem>
        </StaggerGroup>

        {navigation?.stored === false && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/60 px-4 py-3 text-xs text-muted-foreground"
          >
            <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Đơn đã tạo thành công. Trình duyệt chưa lưu được bản xác nhận để
              xem lại.
            </span>
          </p>
        )}

        {navigation?.cartSyncFailed === true && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/60 px-4 py-3 text-xs text-muted-foreground"
          >
            <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Đơn đã tạo thành công. Giỏ hàng chưa đồng bộ xong; hãy kiểm tra
              lại giỏ trước lần mua tiếp theo.
            </span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {!userId && (
            <div className="w-full space-y-2 text-center text-sm">
              <p className="text-muted-foreground">Liên kết theo dõi và cập nhật đơn hàng sẽ được gửi đến email bạn đã cung cấp.</p>
              <Link className="font-semibold text-primary hover:underline" to={`/track-order?orderId=${order.orderId}`}>Tra cứu đơn qua email</Link>
            </div>
          )}
          {userId && isPositiveLongId(order.orderId) && (
            <Link
              className="btn-sheen group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_8px_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)] transition-all duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
              to={`/account/orders/${order.orderId}`}
            >
              <span>Xem đơn hàng</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          )}
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border/80 bg-card/70 px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            to="/products"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
