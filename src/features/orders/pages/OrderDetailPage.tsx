import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CreditCard,
  MapPin,
  Phone,
  RefreshCw,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { getReturnEligibility } from "@/features/returns/eligibility";
import { usePendingReviews } from "@/features/reviews";
import { formatDateTime, formatVND } from "@/lib/format";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId } from "@/shared/types/common";
import { BuyAgainOrderAction } from "../components/BuyAgainOrderAction";
import { CancelOrderDialog } from "../components/CancelOrderDialog";
import { OrderItems } from "../components/OrderItems";
import { OrderStatusBadges } from "../components/OrderStatusBadges";
import { OrderStatusTimeline } from "../components/OrderStatusTimeline";
import { PayOrderAction } from "../components/PayOrderAction";
import { isDeliveredOrderStatus } from "../orderStatus";
import { useOrderDetail } from "../queries";
import type { OrderDetailUserResponse } from "../types";

const ordersPath = "/account/orders";

function OrderDetailContent({
  order,
  refreshing,
  onRefresh,
}: {
  order: OrderDetailUserResponse;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const delivered = isDeliveredOrderStatus(order.orderStatus);
  const pendingReviews = usePendingReviews(delivered);
  const orderPendingReviews =
    delivered &&
    pendingReviews.isSuccess &&
    pendingReviews.fetchStatus === "idle"
      ? pendingReviews.data.filter((item) => item.orderId === order.id)
      : [];
  const reviewableItemIds = new Set(
    orderPendingReviews.map((item) => item.orderItemId),
  );
  const productIdsByItemId = new Map(
    orderPendingReviews.map((item) => [item.orderItemId, item.productId]),
  );

  return (
    <>
      <header className="surface-elevated relative space-y-5 overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xl sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground wrap-anywhere">
              Đơn hàng #{order.id}
            </h1>
            <dl className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground sm:text-sm">
              <div className="flex items-center gap-1.5">
                <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
                <dt>Ngày đặt:</dt>
                <dd>{formatDateTime(order.createdAt)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt>Cập nhật lần cuối:</dt>
                <dd>{formatDateTime(order.updatedAt)}</dd>
              </div>
              {order.cancelledAt && (
                <div className="flex items-center gap-1.5 text-destructive">
                  <dt>Ngày hủy:</dt>
                  <dd>{formatDateTime(order.cancelledAt)}</dd>
                </div>
              )}
            </dl>
          </div>

          {order.canCancel && (
            <CancelOrderDialog key={order.id} orderId={order.id} />
          )}
        </div>

        <OrderStatusBadges
          orderStatus={order.orderStatus}
          paymentStatus={order.paymentStatus}
          prominent
        />

        <OrderStatusTimeline
          status={order.orderStatus}
          cancelledAt={order.cancelledAt}
        />

        {order.cancelReason && (
          <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-3.5 text-sm">
            <p className="text-xs font-medium text-destructive">Lý do hủy</p>
            <p className="mt-1 text-foreground wrap-anywhere">
              {order.cancelReason}
            </p>
          </div>
        )}
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <OrderItems
          items={order.items}
          reviewableItemIds={reviewableItemIds}
          productIdsByItemId={productIdsByItemId}
          returnOrderId={
            getReturnEligibility(order).deadline !== undefined
              ? order.id
              : undefined
          }
        />

        <div className="min-w-0 space-y-4">
          <section className="surface-elevated space-y-2.5 rounded-2xl border border-border/80 p-4 sm:p-5 wrap-anywhere">
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <MapPin aria-hidden="true" className="size-4 text-primary" />
              <span>Thông tin nhận hàng</span>
            </h2>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <User
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              <span>{order.recipientName}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
              <Phone aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{order.recipientPhone}</span>
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              {order.shippingAddress}
            </p>
          </section>

          <section className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-semibold text-foreground">
              <CreditCard aria-hidden="true" className="size-4 text-primary" />
              <span>Thanh toán</span>
            </h2>
            <dl className="rounded-xl border border-border/70 bg-background/45 p-3 text-xs sm:text-sm">
              <dt className="text-muted-foreground">Phương thức lúc đặt đơn</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {order.paymentMethod === "COD"
                  ? "Thanh toán khi nhận hàng"
                  : "VNPay"}
              </dd>
            </dl>

            <dl className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Tiền hàng</dt>
                <dd className="text-foreground">{formatVND(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Phí giao hàng</dt>
                <dd className="text-foreground">
                  {formatVND(order.shippingFee)}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 text-muted-foreground">
                <dt className="wrap-anywhere">
                  Giảm giá{order.couponCode ? ` (${order.couponCode})` : ""}
                </dt>
                <dd className="text-emerald-400">
                  {order.discountAmount > 0 ? "−" : ""}
                  {formatVND(order.discountAmount)}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 border-t border-border/60 pt-3 font-semibold text-foreground">
                <dt>Tổng thanh toán</dt>
                <dd className="text-base font-bold text-primary">
                  {formatVND(order.totalPrice)}
                </dd>
              </div>
            </dl>
            <PayOrderAction
              key={order.id}
              orderId={order.id}
              canPay={order.canPay}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
            <BuyAgainOrderAction
              key={`buy-again-${order.id}`}
              orderId={order.id}
              canBuyAgain={order.canBuyAgain}
              refreshing={refreshing}
            />
          </section>
        </div>
      </div>
    </>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = isPositiveLongId(id) ? id : undefined;
  const orderQuery = useOrderDetail(orderId);

  const apiError =
    orderQuery.error instanceof ApiError ? orderQuery.error : null;
  const notFound = apiError?.status === 404;
  const forbidden =
    apiError?.status === 403 ||
    (apiError?.status === 400 &&
      apiError.message === "You do not have permission to view this order.");

  return (
    <PageTransition>
      <section className="min-w-0 space-y-5">
        <Link
          to={ordersPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Về danh sách đơn hàng</span>
        </Link>

        {!orderId ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>Mã đơn hàng không hợp lệ.</span>
          </p>
        ) : notFound || forbidden ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              {notFound
                ? "Không tìm thấy đơn hàng."
                : "Bạn không có quyền xem đơn hàng này."}
            </span>
          </p>
        ) : orderQuery.isError ? (
          <div
            role="alert"
            className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5"
          >
            <p className="flex items-start gap-2 text-sm font-medium text-destructive">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                {apiError?.message ?? "Không tải được chi tiết đơn hàng."}
              </span>
            </p>
            <Button
              type="button"
              variant="outline"
              className="gap-2 rounded-xl"
              disabled={orderQuery.isFetching}
              onClick={() => void orderQuery.refetch()}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              <span>Thử lại</span>
            </Button>
          </div>
        ) : orderQuery.isPending ? (
          <div className="space-y-4">
            <p role="status" className="sr-only">
              {orderQuery.fetchStatus === "paused"
                ? "Đang chờ kết nối mạng…"
                : "Đang tải chi tiết đơn hàng…"}
            </p>
            <div className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-6">
              <SkeletonBlock className="h-7 w-52" />
              <div className="grid gap-3 sm:grid-cols-2">
                <SkeletonBlock className="h-14 w-full rounded-xl" />
                <SkeletonBlock className="h-14 w-full rounded-xl" />
              </div>
              <SkeletonBlock className="h-20 w-full rounded-xl" />
            </div>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
              <SkeletonBlock className="h-56 w-full rounded-2xl" />
              <SkeletonBlock className="h-56 w-full rounded-2xl" />
            </div>
          </div>
        ) : (
          <OrderDetailContent
            order={orderQuery.data}
            refreshing={orderQuery.isFetching}
            onRefresh={() => void orderQuery.refetch()}
          />
        )}
      </section>
    </PageTransition>
  );
}
