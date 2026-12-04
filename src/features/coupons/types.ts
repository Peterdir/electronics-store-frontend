import { z } from "zod";
import { isPositiveLongId } from "@/shared/types/common";

export const customerCouponSchema = z.object({
  id: z.string().refine(isPositiveLongId),
  code: z.string().min(1),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
  discountValue: z.number().nonnegative(),
  minOrderValue: z.number().nonnegative().nullable(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  available: z.boolean(),
  remainingUses: z.number().int().nonnegative().nullable(),
  collectedAt: z.string().nullable(),
});

export type CustomerCoupon = z.infer<typeof customerCouponSchema>;

export function isCouponAvailable(coupon: CustomerCoupon, now = Date.now()) {
  return coupon.available &&
    (!coupon.startDate || now >= Date.parse(coupon.startDate)) &&
    (!coupon.endDate || now <= Date.parse(coupon.endDate));
}

export function canUseCoupon(coupon: CustomerCoupon, subtotal: number, now = Date.now()) {
  return isCouponAvailable(coupon, now) && subtotal >= (coupon.minOrderValue ?? 0);
}

export function couponDiscountLabel(coupon: CustomerCoupon) {
  return coupon.discountType === "PERCENTAGE" ? `Giảm ${coupon.discountValue}%` :
    `Giảm ${new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(coupon.discountValue)}`;
}
