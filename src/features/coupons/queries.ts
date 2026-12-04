import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/shared/auth/session.store";
import { isExpired } from "@/shared/auth/jwt";
import { ApiError } from "@/shared/api/errors";
import { collectCoupon, getAvailableCoupons, getCollectedCoupons } from "./api";

export function useAvailableCoupons(enabled = true) {
  return useQuery({
    queryKey: ["coupons", "available"],
    queryFn: ({ signal }) => getAvailableCoupons(signal),
    enabled,
    retry: false,
    refetchOnWindowFocus: "always",
  });
}

export function useCollectedCoupons() {
  const token = useSession(state => state.token);
  const userId = useSession(state => state.user?.id);
  return useQuery({
    queryKey: ["coupons", "mine", userId, token],
    enabled: Boolean(userId && token && !isExpired(token)),
    queryFn: async ({ signal }) => {
      if (!userId || !token || !isCurrent(userId, token)) throw new ApiError(401, "Vui lòng đăng nhập lại.");
      const data = await getCollectedCoupons(token, signal);
      if (!isCurrent(userId, token)) throw new ApiError(401, "Phiên đăng nhập đã thay đổi.");
      return data;
    },
    retry: false,
    refetchOnWindowFocus: "always",
  });
}

function isCurrent(userId: string, token: string) {
  const state = useSession.getState();
  return state.user?.id === userId && state.token === token && !isExpired(token);
}

export function useCollectCoupon() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, userId, token }: { id: string; userId: string; token: string }) => {
      if (!isCurrent(userId, token)) throw new ApiError(401, "Vui lòng đăng nhập lại để thu thập mã.");
      const coupon = await collectCoupon(id, token);
      if (!isCurrent(userId, token)) throw new ApiError(401, "Phiên đăng nhập đã thay đổi.");
      return coupon;
    },
    onSuccess: async (_data, { userId, token }) => {
      if (!isCurrent(userId, token)) return;
      await client.invalidateQueries({ queryKey: ["coupons", "mine", userId, token] });
    },
    retry: false,
  });
}
