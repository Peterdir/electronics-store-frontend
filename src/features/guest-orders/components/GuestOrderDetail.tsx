import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderStatusTimeline } from "@/features/orders/components/OrderStatusTimeline";
import { OrderStatusBadges } from "@/features/orders/components/OrderStatusBadges";
import { OrderItems } from "@/features/orders/components/OrderItems";
import { formatDateTime, formatVND } from "@/lib/format";
import {
  useCancelGuestOrder,
  useGuestOrderDetail,
  useLogoutGuestOrder,
  usePayGuestOrder,
} from "../queries";
import { getGuestOrderErrorMessage, useMounted } from "../utils";
import { GuestOrderLookupForm } from "./GuestOrderLookupForm";

export function GuestOrderDetail({ orderId }: { orderId: string }) {
  const mounted = useMounted();
  const navigate = useNavigate();
  const order = useGuestOrderDetail(orderId);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const lock = useRef(false);
  const cancel = useCancelGuestOrder(orderId);
  const pay = usePayGuestOrder(orderId);
  const logout = useLogoutGuestOrder(orderId);
  const isActionPending = cancel.isPending || pay.isPending || logout.isPending;

  async function handleAction(kind: "cancel" | "pay" | "logout") {
    if (lock.current) return;

    lock.current = true;
    setError(null);
    setActionNotice(null);

    try {
      if (kind === "pay") {
        const url = await pay.mutateAsync();
        if (mounted.current) window.location.assign(url);
      } else if (kind === "logout") {
        await logout.mutateAsync();
        if (mounted.current) await navigate("/track-order", { replace: true });
      } else {
        await cancel.mutateAsync(reason);
        if (!mounted.current) return;

        setReason("");
        setActionNotice("Đã hủy đơn hàng. Nếu đơn đã thanh toán, cửa hàng sẽ xử lý hoàn tiền.");
      }
    } catch (error) {
      if (!mounted.current) return;

      setError(getGuestOrderErrorMessage(error));
      if (kind === "cancel") await order.refetch();
    } finally {
      lock.current = false;
    }
  }

  if (order.isPending) return <p role="status">Đang tải đơn hàng…</p>;
  if (order.isError) {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-sm text-destructive">
          {getGuestOrderErrorMessage(order.error)}
        </p>
        <Button variant="outline" onClick={() => void order.refetch()} disabled={order.isFetching}>
          Thử tải lại
        </Button>
        <GuestOrderLookupForm initialOrderId={orderId} />
      </div>
    );
  }

  const data = order.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="break-all text-lg font-semibold">Đơn #{data.id}</h2>
          <p className="text-xs text-muted-foreground">Đặt lúc {formatDateTime(data.createdAt)}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => void order.refetch()}
          disabled={order.isFetching || isActionPending}
          className="gap-2"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Làm mới
        </Button>
      </div>
      <OrderStatusBadges orderStatus={data.orderStatus} paymentStatus={data.paymentStatus} />
      <OrderStatusTimeline status={data.orderStatus} cancelledAt={data.cancelledAt} />
      <section className="space-y-2 rounded-xl border border-border p-4 text-sm wrap-anywhere">
        <h3 className="font-semibold">Thông tin nhận hàng</h3>
        <p>{data.recipientName} · {data.recipientPhone}</p>
        <p>{data.shippingAddress}</p>
        {data.cancelReason && <p>Lý do hủy: {data.cancelReason}</p>}
      </section>
      <OrderItems items={data.items} />
      <dl className="space-y-2 rounded-xl border border-border p-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Tiền hàng</dt>
          <dd>{formatVND(data.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Phí giao hàng</dt>
          <dd>{formatVND(data.shippingFee)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Giảm giá{data.couponCode ? ` (${data.couponCode})` : ""}</dt>
          <dd>−{formatVND(data.discountAmount)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-border pt-2 font-bold">
          <dt>Tổng cộng</dt>
          <dd>{formatVND(data.totalPrice)}</dd>
        </div>
      </dl>
      {actionNotice && <p role="status" className="text-sm text-primary">{actionNotice}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {data.canPay && (
        <Button
          className="min-h-11"
          disabled={isActionPending || order.isFetching}
          onClick={() => void handleAction("pay")}
        >
          Thanh toán qua VNPay
        </Button>
      )}
      {data.canCancel && (
        <form
          className="space-y-3 rounded-xl border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleAction("cancel");
          }}
        >
          <label htmlFor="guest-cancel-reason" className="text-sm font-medium">Lý do hủy đơn</label>
          <textarea
            id="guest-cancel-reason"
            className="form-control"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={200}
            required
          />
          <p className="text-xs text-muted-foreground">Gửi yêu cầu sẽ hủy đơn ngay nếu đơn chưa được giao cho vận chuyển.</p>
          <Button
            type="submit"
            variant="destructive"
            disabled={isActionPending || order.isFetching || !reason.trim()}
          >
            Xác nhận hủy đơn
          </Button>
        </form>
      )}
      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm">
        <Button
          variant="outline"
          disabled={isActionPending}
          onClick={() => void handleAction("logout")}
        >
          Kết thúc phiên xem đơn
        </Button>
        <Link to="/track-order" className="text-primary hover:underline">Tra cứu đơn khác</Link>
      </div>
      <p className="text-xs text-muted-foreground">Trạng thái tự cập nhật mỗi 30 giây. Trên thiết bị dùng chung, hãy kết thúc phiên sau khi xem đơn.</p>
    </div>
  );
}
