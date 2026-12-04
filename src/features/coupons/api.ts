import { z } from "zod";
import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/errors";
import { isPositiveLongId } from "@/shared/types/common";
import { customerCouponSchema } from "./types";

export async function getAvailableCoupons(signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/api/coupon-offers", { signal, headers: { "X-Skip-Auth": "1" } });
  return z.array(customerCouponSchema).parse(data);
}

export async function getCollectedCoupons(token: string, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/api/coupons/mine", {
    signal, meta: { authToken: token, noPublicRetry: true },
  });
  return z.array(customerCouponSchema).parse(data);
}

export async function collectCoupon(id: string, token: string) {
  if (!isPositiveLongId(id)) throw new ApiError(400, "Mã giảm giá không hợp lệ.");
  const { data } = await api.post<unknown>(`/api/coupons/${id}/collect`, undefined, {
    meta: { authToken: token, noPublicRetry: true },
  });
  return customerCouponSchema.parse(data);
}
