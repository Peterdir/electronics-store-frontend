import { z } from "zod";
import { isPositiveLongId } from "@/shared/types/common";
import { OrderStatus, PaymentStatus, PaymentMethod } from "@/shared/types/enums";

export const guestLookupSchema = z.object({
  orderId: z.string().trim().refine(isPositiveLongId, "Mã đơn hàng không hợp lệ."),
  email: z.string().trim().max(254).email("Vui lòng nhập email hợp lệ."),
});

const id = z.string().refine(isPositiveLongId);
const money = z.number().nonnegative();

export const guestOrderSchema = z.object({
  id,
  recipientName: z.string(),
  recipientPhone: z.string(),
  shippingAddress: z.string(),
  subtotal: money,
  shippingFee: money,
  discountAmount: money,
  totalPrice: money,
  couponCode: z.string().nullable(),
  orderStatus: z.enum(OrderStatus),
  paymentStatus: z.enum(PaymentStatus),
  paymentMethod: z.enum(PaymentMethod),
  cancelReason: z.string().nullable(),
  cancelledAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  canCancel: z.boolean(),
  canPay: z.boolean(),
  canBuyAgain: z.boolean(),
  items: z.array(
    z.object({
      id,
      productId: id.nullish(),
      variantId: id.nullable(),
      productName: z.string(),
      variantSku: z.string(),
      thumbnailUrl: z.string().nullable(),
      unitPrice: money,
      quantity: z.number().int().positive(),
      subtotal: money,
    }),
  ),
});

export type GuestOrder = z.infer<typeof guestOrderSchema>;

export function readGuestLinkToken(hash: string): string | null {
  const values = new URLSearchParams(hash.replace(/^#/, "")).getAll("token");
  return values.length === 1 && /^[A-Za-z0-9_-]{43}$/.test(values[0]) ? values[0] : null;
}
