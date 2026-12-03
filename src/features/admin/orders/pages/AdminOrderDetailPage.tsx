import { AlertCircle, ArrowLeft, Calendar } from "lucide-react";
import { Link, useParams } from "react-router";
import { OrderStatusBadges } from "@/features/orders/components/OrderStatusBadges";
import { OrderStatusTimeline } from "@/features/orders/components/OrderStatusTimeline";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId } from "@/shared/types/common";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { AdminCancelOrderDialog } from "../components/AdminCancelOrderDialog";
import { AdminOrderItems } from "../components/AdminOrderItems";
import { AdminOrderRecipient } from "../components/AdminOrderRecipient";
import { AdminOrderSummary } from "../components/AdminOrderSummary";
import { UpdateOrderStatusDialog } from "../components/UpdateOrderStatusDialog";
import { useAdminOrderDetail } from "../queries";

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const orderId = isPositiveLongId(id) ? id : undefined;
  const query = useAdminOrderDetail(orderId);
  const order = query.data;
  const status = query.error instanceof ApiError ? query.error.status : undefined;
  const unavailable = status === 403 || status === 404;

  return (
    <PageTransition>
      <section className="min-w-0 space-y-6">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Về danh sách đơn hàng</span>
        </Link>
        <AdminPageHeader title="Chi tiết đơn quản trị" />
        {!orderId ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="font-medium">Mã đơn hàng không hợp lệ.</p>
          </div>
        ) : unavailable ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="font-medium">
              {status === 404
                ? "Không tìm thấy đơn hàng."
                : "Bạn không có quyền xem đơn hàng này."}
            </p>
          </div>
        ) : !order ? (
          query.isError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <div className="space-y-1">
                <p className="font-medium">
                  {query.error.message || "Không tải được chi tiết đơn hàng."}
                </p>
                <p className="text-xs text-destructive/80">
                  Nhấn F5 để tải lại trang.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <p role="status" className="sr-only">
                {query.fetchStatus === "paused"
                  ? "Đang chờ kết nối mạng…"
                  : "Đang tải chi tiết đơn hàng…"}
              </p>
              <SkeletonBlock className="h-44 w-full rounded-2xl" />
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-6">
                  <SkeletonBlock className="h-40 w-full rounded-2xl" />
                  <SkeletonBlock className="h-56 w-full rounded-2xl" />
                </div>
                <SkeletonBlock className="h-52 w-full rounded-2xl" />
              </div>
            </div>
          )
        ) : (
          <div aria-busy={query.isFetching} className="space-y-6">
            {query.isError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p>
                  Không cập nhật được đơn hàng: {query.error.message} Dữ liệu dưới đây có thể chưa mới nhất. Nhấn F5 để tải lại trang.
                </p>
              </div>
            )}
            <section className="surface-elevated relative space-y-5 overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xl sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent"
              />
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2.5">
                  <h2 className="font-mono text-xl font-semibold tracking-tight wrap-anywhere">
                    Đơn hàng #{order.id}
                  </h2>
                  <OrderStatusBadges
                    orderStatus={order.orderStatus}
                    paymentStatus={order.paymentStatus}
                    prominent
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <UpdateOrderStatusDialog
                    key={order.id}
                    order={order}
                    disabled={query.isFetching || query.isError}
                  />
                  <AdminCancelOrderDialog
                    key={`cancel-${order.id}`}
                    order={order}
                    disabled={query.isFetching || query.isError}
                  />
                </div>
              </div>

              <div className="border-t border-border/60 pt-4">
                <OrderStatusTimeline
                  status={order.orderStatus}
                  cancelledAt={order.cancelledAt}
                />
              </div>

              <dl className="grid gap-4 border-t border-border/60 pt-4 text-sm sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar aria-hidden="true" className="size-3.5" />
                    <span>Ngày đặt</span>
                  </dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(order.createdAt)}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar aria-hidden="true" className="size-3.5" />
                    <span>Cập nhật lần cuối</span>
                  </dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(order.updatedAt)}
                  </dd>
                </div>
                {order.cancelledAt && (
                  <div className="space-y-1">
                    <dt className="text-xs text-muted-foreground">Ngày hủy</dt>
                    <dd className="font-medium text-destructive tabular-nums">
                      {formatDateTime(order.cancelledAt)}
                    </dd>
                  </div>
                )}
                {order.cancelReason && (
                  <div className="space-y-1 sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">Lý do hủy</dt>
                    <dd className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm whitespace-pre-wrap wrap-anywhere">
                      {order.cancelReason}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
            <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="min-w-0 space-y-6">
                <AdminOrderRecipient order={order} />
                <AdminOrderItems items={order.items} />
              </div>
              <AdminOrderSummary order={order} />
            </div>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
