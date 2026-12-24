import { z } from "zod";
import type { ID } from "@/shared/types/common";
import { OrderStatus, PaymentMethod, PaymentStatus } from "@/shared/types/enums";
import type { ShippingMethod } from "./checkoutOptions";

export interface CheckoutItem {
  productVariantId: ID;
  quantity: number;
}

export type CheckoutAddress =
  | { addressId: ID; recipientName?: never; recipientPhone?: never; shippingAddress?: never }
  | { addressId?: never; recipientName: string; recipientPhone: string; shippingAddress: string };

export type CheckoutSource =
  | { kind: "userCart" }
  | { kind: "guestCart"; items: CheckoutItem[] }
  | { kind: "buyNow"; item: CheckoutItem };

export type CheckoutRequest = CheckoutAddress & {
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  contactEmail?: string;
  directItems?: CheckoutItem[];
  checkoutSessionId?: ID;
  idempotencyKey?: string;
};

export interface CheckoutSession {
  userId: ID | null;
  token: string | null;
}

export type CheckoutReservationSource = "USER_CART" | "GUEST_CART" | "BUY_NOW";
export type CheckoutReservationStatus = "ACTIVE" | "CONSUMED" | "RELEASED" | "EXPIRED";

export interface CreateCheckoutSessionRequest {
  sourceType?: CheckoutReservationSource;
  items?: CheckoutItem[];
}

export interface CheckoutSessionQuoteRequest {
  shippingMethod: ShippingMethod;
  couponCode?: string;
}

const money = z.number().nonnegative();
const id = z.string().min(1);

export const reservationIssueSchema = z.object({
  variantId: id,
  productName: z.string().nullish(),
  requested: z.number().int().positive(),
  available: z.number().int().nonnegative(),
  message: z.string(),
});

export type ReservationIssue = z.infer<typeof reservationIssueSchema>;

export const checkoutReservationItemSchema = z.object({
  productVariantId: id,
  productName: z.string().nullish(),
  variantSku: z.string().nullish(),
  imageUrl: z.string().nullish(),
  unitPrice: money,
  quantity: z.number().int().positive(),
  subtotal: money,
});

export type CheckoutReservationItem = z.infer<typeof checkoutReservationItemSchema>;

export const checkoutReservationSessionSchema = z.object({
  sessionId: id,
  sourceType: z.enum(["USER_CART", "GUEST_CART", "BUY_NOW"]),
  status: z.enum(["ACTIVE", "CONSUMED", "RELEASED", "EXPIRED"]),
  expiresAt: z.iso.datetime(),
  serverTime: z.iso.datetime(),
  subtotal: money,
  items: z.array(checkoutReservationItemSchema),
  guestCheckoutToken: z.string().min(1).nullish(),
});

export type CheckoutReservationSession = z.infer<typeof checkoutReservationSessionSchema>;

export const checkoutSessionQuoteSchema = z.object({
  sessionId: id,
  subtotal: money,
  shippingFee: money,
  couponCode: z.string().nullish(),
  couponValid: z.boolean().nullish(),
  couponMessage: z.string().nullish(),
  discountAmount: money,
  totalPrice: money,
  expiresAt: z.iso.datetime(),
  serverTime: z.iso.datetime(),
});

export type CheckoutSessionQuote = z.infer<typeof checkoutSessionQuoteSchema>;

export const checkoutResponseSchema = z.object({
  orderId: id,
  recipientName: z.string(),
  recipientPhone: z.string(),
  shippingAddress: z.string(),
  subtotal: money,
  shippingFee: money,
  couponCode: z.string().nullish(),
  discountAmount: money,
  totalPrice: money,
  orderStatus: z.enum(OrderStatus),
  paymentStatus: z.enum(PaymentStatus),
  paymentMethod: z.enum(PaymentMethod),
  createdAt: z.iso.datetime(),
  items: z.array(z.object({
    id,
    productId: id.nullish(),
    variantId: id.nullish(),
    productName: z.string(),
    variantSku: z.string(),
    thumbnailUrl: z.string().nullish(),
    unitPrice: money,
    quantity: z.number().int().positive(),
    subtotal: money,
  })).min(1),
  message: z.string(),
  paymentUrl: z.string().nullish(),
  isGuestOrder: z.boolean(),
});

export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>;
