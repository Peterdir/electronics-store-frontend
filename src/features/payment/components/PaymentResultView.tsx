import { ArrowRight, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { OrderStatusEmblem, type OrderStatusKind } from "./OrderStatusEmblem";

interface Props {
  kind: OrderStatusKind;
  message: string;
  orderId?: string;
  viewableOrderId?: string;
}

const titles: Record<OrderStatusKind, string> = {
  pending: "Đang xác nhận thanh toán",
  success: "Thanh toán thành công",
  cancelled: "Bạn đã hủy thanh toán",
  failed: "Thanh toán không thành công",
  unknown: "Chưa xác định được kết quả thanh toán",
};

const cardTones: Record<OrderStatusKind, { border: string; glow: string }> = {
  pending: {
    border: "border-primary/30",
    glow: "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(103 232 249 / 0.12), transparent 70%)",
  },
  success: {
    border: "border-emerald-500/30",
    glow: "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(16 185 129 / 0.14), transparent 70%)",
  },
  cancelled: {
    border: "border-amber-500/30",
    glow: "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(245 158 11 / 0.11), transparent 70%)",
  },
  failed: {
    border: "border-destructive/35",
    glow: "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(244 63 94 / 0.12), transparent 70%)",
  },
  unknown: {
    border: "border-amber-500/30",
    glow: "radial-gradient(ellipse 65% 55% at 50% 0%, rgb(245 158 11 / 0.11), transparent 70%)",
  },
};

export function PaymentResultView({
  kind,
  message,
  orderId,
  viewableOrderId,
}: Props) {
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id);
  const canViewHistory = Boolean(userId && token && !isExpired(token));
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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

  const tone = cardTones[kind];

  return (
    <PageTransition>
      <section
        className={`surface-elevated relative mx-auto max-w-xl space-y-5 overflow-hidden rounded-2xl border p-6 text-center sm:p-8 ${tone.border}`}
        aria-busy={kind === "pending"}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ background: tone.glow }}
        />

        <OrderStatusEmblem kind={kind} />

        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {titles[kind]}
        </h1>

        <div role="status" className="space-y-3">
          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            {message}
          </p>

          {orderId && (
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground">
                <span>Mã đơn:</span>
                <strong className="break-all font-semibold tabular-nums text-foreground">
                  {orderId}
                </strong>
                <button
                  type="button"
                  onClick={() => copyOrderId(orderId)}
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
          )}

          {(kind === "cancelled" || kind === "failed") && (
            <p className="rounded-xl border border-border/70 bg-background/50 px-4 py-2.5 text-xs leading-5 text-muted-foreground">
              Đơn hàng đã được tạo. Hủy hoặc thất bại thanh toán không đồng
              nghĩa đơn hàng đã bị hủy.
            </p>
          )}
        </div>

        {kind !== "pending" && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!canViewHistory && (
              <Link className="inline-flex min-h-10 items-center rounded-xl border border-border px-4 text-xs font-medium text-primary"
                to={orderId ? `/track-order?orderId=${encodeURIComponent(orderId)}` : "/track-order"}>
                Tra cứu đơn qua email
              </Link>
            )}
            {canViewHistory && viewableOrderId && (
              <Link
                className="btn-sheen group inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35)] transition-all duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
                to={`/account/orders/${viewableOrderId}`}
              >
                <span>Xem đơn hàng</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            )}
            {canViewHistory && (
              <Link
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border/80 bg-background/70 px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                to="/account/orders"
              >
                Lịch sử đơn hàng
              </Link>
            )}
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border/80 bg-background/70 px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              to="/products"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
