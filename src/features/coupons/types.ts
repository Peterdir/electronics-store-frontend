import { z } from "zod";
import { formatVND } from "@/lib/format";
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
  usedByCurrentUser: z.boolean().optional(),
  usageLimitPerUser: z.number().int().nonnegative().nullish(),
  remainingUses: z.number().int().nonnegative().nullable(),
  collectedAt: z.string().nullable(),
});

export type CustomerCoupon = z.infer<typeof customerCouponSchema>;

export function isCouponAvailable(coupon: CustomerCoupon, now = Date.now()) {
  return coupon.available &&
    !coupon.usedByCurrentUser &&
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

export function calculateCouponDiscount(
  coupon: Pick<CustomerCoupon, "discountType" | "discountValue">,
  subtotal: number,
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0 || coupon.discountValue <= 0) {
    return 0;
  }

  const rawDiscount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : Math.round(coupon.discountValue);

  return Math.min(subtotal, Math.max(0, rawDiscount));
}

export type CouponPreviewResult =
  | { status: "none"; discountAmount: 0 }
  | { status: "loading"; code: string; discountAmount: 0 }
  | {
      status: "applied";
      code: string;
      coupon?: CustomerCoupon;
      discountAmount: number;
      message: string;
    }
  | {
      status: "min-order-not-met";
      code: string;
      coupon?: CustomerCoupon;
      discountAmount: 0;
      message: string;
    }
  | {
      status: "unavailable";
      code: string;
      coupon?: CustomerCoupon;
      discountAmount: 0;
      message: string;
    }
  | { status: "unverified"; code: string; discountAmount: 0; message: string };

export function previewCouponDiscount(
  rawCode: string,
  subtotal: number,
  coupons: readonly CustomerCoupon[],
  options?: { now?: number; isLoading?: boolean },
): CouponPreviewResult {
  const trimmedCode = rawCode.trim();
  if (!trimmedCode) {
    return { status: "none", discountAmount: 0 };
  }

  const normalizedCode = trimmedCode.toLocaleUpperCase("en-US");
  const matched = coupons.find(
    (coupon) => coupon.code.trim().toLocaleUpperCase("en-US") === normalizedCode,
  );

  if (!matched) {
    if (options?.isLoading) {
      return { status: "loading", code: trimmedCode, discountAmount: 0 };
    }

    return {
      status: "unverified",
      code: trimmedCode,
      discountAmount: 0,
      message:
        "Không tìm thấy thông tin mã này trong danh sách ưu đãi hiện có; mã sẽ được hệ thống kiểm tra lại khi đặt hàng.",
    };
  }

  const now = options?.now ?? Date.now();
  if (!isCouponAvailable(matched, now)) {
    return {
      status: "unavailable",
      code: matched.code,
      coupon: matched,
      discountAmount: 0,
      message: "Mã giảm giá đã hết hạn, hết lượt hoặc ngừng áp dụng.",
    };
  }

  const minOrderValue = matched.minOrderValue ?? 0;
  if (subtotal < minOrderValue) {
    return {
      status: "min-order-not-met",
      code: matched.code,
      coupon: matched,
      discountAmount: 0,
      message: `Đơn hàng cần tối thiểu ${formatVND(minOrderValue)} để áp dụng mã ${matched.code}.`,
    };
  }

  const discountAmount = calculateCouponDiscount(matched, subtotal);
  return {
    status: "applied",
    code: matched.code,
    coupon: matched,
    discountAmount,
    message: `Đã áp dụng mã ${matched.code}: giảm ${formatVND(discountAmount)}.`,
  };
}
