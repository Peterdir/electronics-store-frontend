import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/errors";
import type { ID } from "@/shared/types/common";
import {
  clearActiveReservation,
  readGuestCheckoutToken,
  saveActiveReservation,
  saveGuestCheckoutToken,
} from "./reservation.storage";
import { isCheckoutSessionCurrent } from "./session";
import {
  checkoutReservationSessionSchema,
  checkoutResponseSchema,
  checkoutSessionQuoteSchema,
  reservationIssueSchema,
  type CheckoutRequest,
  type CheckoutReservationSession,
  type CheckoutSession,
  type CheckoutSessionQuote,
  type CheckoutSessionQuoteRequest,
  type CreateCheckoutSessionRequest,
  type ReservationIssue,
} from "./types";

const GUEST_TOKEN_HEADER = "X-Guest-Checkout-Token";
const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

function guestHeaders(session: CheckoutSession): Record<string, string> {
  if (session.userId !== null) return {};
  const guestToken = readGuestCheckoutToken();
  return guestToken ? { [GUEST_TOKEN_HEADER]: guestToken } : {};
}

export function extractReservationIssues(error: unknown): ReservationIssue[] {
  if (!(error instanceof ApiError) || !Array.isArray(error.issues)) {
    return [];
  }
  const parsed: ReservationIssue[] = [];
  for (const item of error.issues) {
    const result = reservationIssueSchema.safeParse(item);
    if (result.success) parsed.push(result.data);
  }
  return parsed;
}

export async function createCheckoutSession(
  payload: CreateCheckoutSessionRequest,
  session: CheckoutSession,
): Promise<CheckoutReservationSession> {
  if (!isCheckoutSessionCurrent(session)) {
    throw new ApiError(401, "Phiên mua hàng đã thay đổi. Hãy bắt đầu lại checkout.");
  }

  const response = await api.post<unknown>("/api/checkout-sessions", payload, {
    headers: guestHeaders(session),
    meta: { noPublicRetry: true, checkoutSession: session },
  });
  const result = checkoutReservationSessionSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, "Không thể xác nhận phiên giữ chỗ từ máy chủ.");
  }
  if (session.userId === null && result.data.guestCheckoutToken) {
    saveGuestCheckoutToken(result.data.guestCheckoutToken);
  }
  if (result.data.status === "ACTIVE") {
    const parsedServer = Date.parse(result.data.serverTime);
    saveActiveReservation({
      sessionId: result.data.sessionId,
      userId: session.userId,
      expiresAt: result.data.expiresAt,
      serverTime: result.data.serverTime,
      clockOffsetMs: Number.isFinite(parsedServer) ? parsedServer - Date.now() : 0,
      itemCount: result.data.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: result.data.subtotal,
    });
  }
  return result.data;
}

export async function getCheckoutSession(
  sessionId: ID,
  session: CheckoutSession,
): Promise<CheckoutReservationSession> {
  if (!isCheckoutSessionCurrent(session)) {
    throw new ApiError(401, "Phiên mua hàng đã thay đổi. Hãy bắt đầu lại checkout.");
  }

  const response = await api.get<unknown>(`/api/checkout-sessions/${sessionId}`, {
    headers: guestHeaders(session),
    meta: { noPublicRetry: true, checkoutSession: session },
  });
  const result = checkoutReservationSessionSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, "Dữ liệu phiên giữ chỗ không hợp lệ.");
  }
  if (result.data.status === "ACTIVE") {
    const parsedServer = Date.parse(result.data.serverTime);
    saveActiveReservation({
      sessionId: result.data.sessionId,
      userId: session.userId,
      expiresAt: result.data.expiresAt,
      serverTime: result.data.serverTime,
      clockOffsetMs: Number.isFinite(parsedServer) ? parsedServer - Date.now() : 0,
      itemCount: result.data.items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: result.data.subtotal,
    });
  } else {
    clearActiveReservation();
  }
  return result.data;
}

export async function quoteCheckoutSession(
  sessionId: ID,
  payload: CheckoutSessionQuoteRequest,
  session: CheckoutSession,
  signal?: AbortSignal,
): Promise<CheckoutSessionQuote> {
  if (!isCheckoutSessionCurrent(session)) {
    throw new ApiError(401, "Phiên mua hàng đã thay đổi. Hãy bắt đầu lại checkout.");
  }

  const response = await api.post<unknown>(`/api/checkout-sessions/${sessionId}/quote`, payload, {
    headers: guestHeaders(session),
    signal,
    meta: { noPublicRetry: true, checkoutSession: session },
  });
  const result = checkoutSessionQuoteSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, "Không thể đọc báo giá đơn hàng từ máy chủ.");
  }
  return result.data;
}

export async function releaseCheckoutSession(
  sessionId: ID,
  session: CheckoutSession,
): Promise<void> {
  if (!isCheckoutSessionCurrent(session)) {
    clearActiveReservation();
    return;
  }
  try {
    await api.delete(`/api/checkout-sessions/${sessionId}`, {
      headers: guestHeaders(session),
      meta: { noPublicRetry: true, checkoutSession: session },
    });
  } finally {
    clearActiveReservation();
  }
}

export async function placeOrder(
  payload: CheckoutRequest,
  session: CheckoutSession,
  options?: { idempotencyKey?: string },
) {
  if (!isCheckoutSessionCurrent(session)) {
    throw new ApiError(401, "Phiên mua hàng đã thay đổi. Hãy bắt đầu lại checkout.");
  }

  const headers: Record<string, string> = {
    ...(payload.checkoutSessionId ? guestHeaders(session) : {}),
  };
  const key = options?.idempotencyKey?.trim() || payload.idempotencyKey?.trim();
  if (key) {
    headers[IDEMPOTENCY_KEY_HEADER] = key;
  }

  const response = await api.post<unknown>("/api/orders/checkout", payload, {
    ...(Object.keys(headers).length > 0 ? { headers } : {}),
    meta: { noPublicRetry: true, checkoutSession: session },
  });
  const result = checkoutResponseSchema.safeParse(response.data);
  if (!result.success || result.data.isGuestOrder !== (session.userId === null) ||
      result.data.paymentMethod !== payload.paymentMethod) {
    throw new ApiError(0, "Máy chủ đã phản hồi nhưng thông tin xác nhận đơn không hợp lệ.");
  }
  return result.data;
}
