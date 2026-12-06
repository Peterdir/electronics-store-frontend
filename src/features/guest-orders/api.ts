import { z } from "zod";
import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/errors";
import { isPositiveLongId } from "@/shared/types/common";
import { getVnpayRedirectUrl } from "@/features/payment/redirect";
import { cancelOrderSchema } from "@/features/orders/schemas";
import { guestLookupSchema, guestOrderSchema } from "./schemas";

const config = {
  withCredentials: true,
  headers: { "X-Skip-Auth": "1", "X-Guest-Order-Action": "1" },
  meta: { noPublicRetry: true },
};

function path(orderId: string) {
  if (!isPositiveLongId(orderId)) {
    throw new Error("Mã đơn hàng không hợp lệ.");
  }

  return `/api/guest-orders/${orderId}`;
}

function parseOrder(data: unknown, orderId: string) {
  const result = guestOrderSchema.safeParse(data);
  if (!result.success || result.data.id !== orderId) {
    throw new ApiError(0, "Thông tin đơn hàng trả về không hợp lệ.");
  }

  return result.data;
}

export async function requestGuestOrderLink(input: { orderId: string; email: string }) {
  await api.post(
    "/api/guest-orders/access-links",
    guestLookupSchema.parse(input),
    config,
  );
}

export async function exchangeGuestOrderLink(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    throw new Error("Liên kết không hợp lệ. Vui lòng yêu cầu liên kết mới.");
  }

  const { data } = await api.post("/api/guest-orders/session", { token }, config);
  const result = z.object({ orderId: z.string().refine(isPositiveLongId) }).safeParse(data);
  if (!result.success) {
    throw new ApiError(0, "Không nhận được thông tin xác thực đơn hàng.");
  }

  return result.data.orderId;
}

export async function getGuestOrder(orderId: string, signal: AbortSignal) {
  const { data } = await api.get(path(orderId), { ...config, signal });
  return parseOrder(data, orderId);
}

export async function cancelGuestOrder(orderId: string, reason: string) {
  const { data } = await api.post(
    `${path(orderId)}/cancel`,
    cancelOrderSchema.parse({ reason }),
    config,
  );
  return parseOrder(data, orderId);
}

export async function payGuestOrder(orderId: string) {
  const { data } = await api.post(`${path(orderId)}/pay`, undefined, config);
  const result = z.object({ orderId: z.string(), paymentUrl: z.string() }).safeParse(data);
  if (!result.success || result.data.orderId !== orderId) {
    throw new ApiError(0, "Thông tin thanh toán không hợp lệ.");
  }

  return getVnpayRedirectUrl(result.data);
}

export async function logoutGuestOrder(orderId: string) {
  await api.post(`${path(orderId)}/logout`, undefined, config);
}
