import type { OrderStatus } from "@/shared/types/enums";
import type { UpdateOrderStatusValues } from "./schemas";
import type { OrderDetailAdminResponse } from "./types";

type FulfillmentStatus = UpdateOrderStatusValues["newStatus"];

const nextStatuses: Partial<Record<OrderStatus, FulfillmentStatus>> = {
  PENDING: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "DELIVERED",
};

export function getNextFulfillmentStatus(status: OrderStatus): FulfillmentStatus | undefined {
  return nextStatuses[status];
}

export function canUpdateFulfillmentStatus(current: OrderStatus, next: FulfillmentStatus) {
  return getNextFulfillmentStatus(current) === next;
}

export function canCancelAdminOrder(status: OrderStatus) {
  return status === "PENDING" || status === "PROCESSING";
}

export function getFulfillmentPaymentError(
  order: Pick<OrderDetailAdminResponse, "paymentMethod" | "paymentStatus">,
  nextStatus: FulfillmentStatus,
): string | null {
  if (order.paymentStatus === "PAID") return null;
  if (order.paymentStatus === "PENDING_REFUND" || order.paymentStatus === "REFUNDED") {
    return "Không thể cập nhật trạng thái xử lý/giao hàng cho đơn đang chờ hoàn tiền hoặc đã hoàn tiền.";
  }
  if (order.paymentMethod === "COD" && order.paymentStatus === "UNPAID") return null;
  if (
    order.paymentMethod === "VNPAY" &&
    (nextStatus === "PROCESSING" || nextStatus === "SHIPPED" || nextStatus === "DELIVERED")
  ) {
    return "Đơn VNPay chưa được xác nhận thanh toán. Vui lòng kiểm tra giao dịch trước khi xử lý hoặc giao hàng.";
  }
  return null;
}

export function getDeliveryPaymentError(
  order: Pick<OrderDetailAdminResponse, "paymentMethod" | "paymentStatus">,
): string | null {
  if (order.paymentStatus === "PAID") return null;
  if (order.paymentStatus === "PENDING_REFUND" || order.paymentStatus === "REFUNDED") {
    return "Không thể xác nhận đã giao cho đơn đang chờ hoàn tiền hoặc đã hoàn tiền.";
  }
  if (order.paymentMethod === "COD" && order.paymentStatus === "UNPAID") return null;
  return "Đơn VNPay chưa được xác nhận thanh toán. Vui lòng kiểm tra giao dịch và tải lại dữ liệu trước khi xác nhận đã giao.";
}
