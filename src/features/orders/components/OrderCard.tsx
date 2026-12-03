import { ArrowRight, Calendar } from "lucide-react";
import { Link } from "react-router";
import { formatDateTime, formatVND } from "@/lib/format";
import { orderStatusTones } from "../orderStatus";
import type { OrderListUserResponse } from "../types";
import { OrderStatusBadges } from "./OrderStatusBadges";

interface OrderCardProps {
  order: OrderListUserResponse;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article
      className="order-card surface-elevated relative space-y-4 rounded-2xl border border-border/80 p-5 transition-colors hover:border-primary/35"
      data-order-tone={orderStatusTones[order.orderStatus] ?? "neutral"}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold tracking-tight text-foreground break-words">
            Đơn hàng #{order.id}
          </h2>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
            <span>Ngày đặt: {formatDateTime(order.orderDate)}</span>
          </p>
        </div>

        <OrderStatusBadges
          orderStatus={order.orderStatus}
          paymentStatus={order.paymentStatus}
        />
      </header>

      <ul className="divide-y divide-border/60">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-4 py-3 first:pt-1"
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground break-words">
                {item.productName}
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                SKU: {item.variantSku || "Không có"}
                {" · "}Số lượng: {item.quantity}
              </p>
            </div>

            <p className="shrink-0 text-sm font-medium tabular-nums text-foreground">
              {formatVND(item.subtotal)}
            </p>
          </li>
        ))}
      </ul>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <p className="text-xs text-muted-foreground sm:text-sm">
          {order.totalItems} sản phẩm
          {" · "}
          {order.paymentMethod === "COD"
            ? "Thanh toán khi nhận hàng"
            : "VNPay"}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm font-medium text-muted-foreground">
            Tổng tiền:{" "}
            <span className="text-base font-bold tabular-nums text-primary sm:text-lg">
              {formatVND(order.totalPrice)}
            </span>
          </p>

          <Link
            to={`/account/orders/${order.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
          >
            <span>Xem chi tiết</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </footer>
    </article>
  );
}
