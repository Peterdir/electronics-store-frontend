import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { qk } from "@/shared/api/queryKeys";
import type { ID } from "@/shared/types/common";
import { useGuestCart } from "@/features/cart/guestCart.store";
import { useCartMerge } from "@/features/cart/cartMerge.store";
import { withCartWrite } from "@/features/cart/cartWrite";
import { placeOrder, quoteCheckoutSession } from "./api";
import type { ShippingMethod } from "./checkoutOptions";
import { clearActiveReservation } from "./reservation.storage";
import { isCheckoutSessionCurrent } from "./session";
import { saveConfirmation } from "./confirmation.storage";
import type { CheckoutRequest, CheckoutSession, CheckoutSource } from "./types";

interface PlaceOrderVariables {
  payload: CheckoutRequest;
  session: CheckoutSession;
  source: CheckoutSource;
  idempotencyKey?: string;
}

const pendingSessions = new Set<string>();

export function useCheckoutSessionQuote({
  sessionId,
  session,
  shippingMethod,
  couponCode,
  enabled,
}: {
  sessionId: ID | null | undefined;
  session: CheckoutSession;
  shippingMethod: ShippingMethod;
  couponCode: string;
  enabled: boolean;
}) {
  const trimmedCoupon = couponCode.trim();
  return useQuery({
    queryKey: [
      "checkout-session-quote",
      session.userId ?? "guest",
      sessionId ?? null,
      shippingMethod,
      trimmedCoupon,
    ],
    enabled: Boolean(enabled && sessionId),
    retry: false,
    staleTime: 15_000,
    queryFn: ({ signal }) =>
      quoteCheckoutSession(
        sessionId!,
        {
          shippingMethod,
          ...(trimmedCoupon ? { couponCode: trimmedCoupon } : {}),
        },
        session,
        signal,
      ),
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: async ({ payload, session, source, idempotencyKey }: PlaceOrderVariables) => {
      const key = session.userId ?? "guest";
      if (pendingSessions.has(key)) throw new Error("Một yêu cầu đặt hàng đang được xử lý.");
      if (useCartMerge.getState().isMerging) throw new Error("Giỏ hàng đang được đồng bộ.");
      async function submit() {
        pendingSessions.add(key);

        try {
          const order = await placeOrder(payload, session, { idempotencyKey });
          clearActiveReservation();
          if (!isCheckoutSessionCurrent(session)) {
            throw new Error("Đơn đã được tạo nhưng phiên mua hàng đã thay đổi. Hãy kiểm tra đơn trong tài khoản ban đầu.");
          }

          if (session.userId) {
            void queryClient.invalidateQueries({
              queryKey: [...qk.orders, session.userId, "list"],
              refetchType: "none",
            }).catch(() => undefined);
          }

          const stored = saveConfirmation(order, session.userId);
          let cartSyncFailed = false;
          try {
            if (source.kind === "guestCart") {
              useGuestCart.getState().consumePurchased(payload.directItems ?? []);
            } else if (source.kind === "userCart") {
              const queryKey = [...qk.cart, session.userId];
              await queryClient.cancelQueries({ queryKey, exact: true });
              if (isCheckoutSessionCurrent(session)) {
                await queryClient.invalidateQueries({ queryKey, exact: true, refetchType: "none" });
              }
            }
          } catch {
            cartSyncFailed = true;
          }

          return { confirmation: { userId: session.userId, order }, stored, cartSyncFailed };
        } finally {
          pendingSessions.delete(key);
        }
      }

      if (source.kind === "userCart") {
        if (!session.userId || !session.token) {
          throw new Error("Vui lòng đăng nhập để thanh toán từ giỏ hàng.");
        }
        return withCartWrite({ userId: session.userId, token: session.token }, submit);
      }
      return submit();
    },
  });
}
