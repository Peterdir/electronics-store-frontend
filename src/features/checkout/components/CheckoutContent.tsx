import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { AddressForm } from "@/features/address/components/AddressForm";
import { useGetAddresses } from "@/features/address/queries";
import {
  emptyAddressValues,
  toManualCheckoutAddress,
  type AddressFormValues,
} from "@/features/address/schemas";
import { getVnpayRedirectUrl } from "@/features/payment/redirect";
import { useSession } from "@/shared/auth/session.store";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { EASE_OUT_EXPO, SPRING_INDICATOR } from "@/shared/motion/presets";
import type { ID } from "@/shared/types/common";
import { PaymentMethod } from "@/shared/types/enums";
import { buildCheckoutRequest } from "../buildCheckoutRequest";
import { shippingOptions, type ShippingMethod } from "../checkoutOptions";
import { useCheckoutSessionQuote, usePlaceOrder } from "../queries";
import { isCheckoutSessionCurrent } from "../session";
import type {
  CheckoutReservationSession,
  CheckoutSource,
  ReservationIssue,
} from "../types";
import {
  CouponInput,
  PaymentMethodSelector,
  ShippingMethodSelector,
} from "./CheckoutOptions";
import { OrderSummaryPanel } from "./OrderSummaryPanel";
import { ReservationCountdownBanner } from "./ReservationCountdownBanner";
import { CollectedCouponPicker } from "@/features/coupons/components/CollectedCouponPicker";
import {
  useAvailableCoupons,
  useCollectedCoupons,
} from "@/features/coupons/queries";
import {
  previewCouponDiscount,
  type CouponPreviewResult,
  type CustomerCoupon,
} from "@/features/coupons/types";

interface Props {
  userId: ID | null;
  subtotal: number;
  source: CheckoutSource;
  canSubmit?: boolean;
  reservation?: CheckoutReservationSession | null;
  isReacquiring?: boolean;
  reacquireError?: string | null;
  reacquireIssues?: ReservationIssue[];
  onReacquire?: () => void;
  children: ReactNode;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

const contactEmailSchema = z
  .string()
  .trim()
  .max(254, "Email tối đa 254 ký tự.")
  .email("Email không hợp lệ.")
  .optional();

export function CheckoutContent({
  userId,
  subtotal,
  source,
  canSubmit = true,
  reservation = null,
  isReacquiring = false,
  reacquireError = null,
  reacquireIssues = [],
  onReacquire,
  children,
}: Props) {
  const navigate = useNavigate();
  const placeOrder = usePlaceOrder();
  const submitting = useRef(false);
  const mounted = useRef(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [trackedSessionId, setTrackedSessionId] = useState<string | null>(
    reservation?.sessionId ?? null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [outcomeUnknown, setOutcomeUnknown] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [reservationExpired, setReservationExpired] = useState(
    Boolean(reservation && reservation.status !== "ACTIVE"),
  );
  const [paymentRedirectUrl, setPaymentRedirectUrl] = useState<string | null>(
    null,
  );
  const busy = placeOrder.isPending || completed;

  const currentSessionId = reservation?.sessionId ?? null;
  if (currentSessionId !== trackedSessionId) {
    setTrackedSessionId(currentSessionId);
    setIdempotencyKey(null);
    setOutcomeUnknown(false);
    setSubmitError(null);
    setReservationExpired(Boolean(reservation && reservation.status !== "ACTIVE"));
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const addresses = useGetAddresses();
  const emailId = useId();
  const [contactEmail, setContactEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.COD,
  );
  const [couponCode, setCouponCode] = useState("");
  const [debouncedCouponCode, setDebouncedCouponCode] = useState("");
  const [couponClock, setCouponClock] = useState(Date.now);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedCouponCode(couponCode.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [couponCode]);

  useEffect(() => {
    const timer = window.setInterval(() => setCouponClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const quoteSession = { userId, token: useSession.getState().token };
  const quoteQuery = useCheckoutSessionQuote({
    sessionId: reservation?.sessionId,
    session: quoteSession,
    shippingMethod,
    couponCode: debouncedCouponCode,
    enabled: Boolean(reservation && !reservationExpired && !completed),
  });

  const collectedCouponsQuery = useCollectedCoupons();
  const availableCouponsQuery = useAvailableCoupons();

  const knownCoupons = (() => {
    const byCode = new Map<string, CustomerCoupon>();
    for (const coupon of collectedCouponsQuery.data ?? []) {
      byCode.set(coupon.code.trim().toLocaleUpperCase("en-US"), coupon);
    }
    for (const coupon of availableCouponsQuery.data ?? []) {
      const key = coupon.code.trim().toLocaleUpperCase("en-US");
      if (!byCode.has(key)) byCode.set(key, coupon);
    }
    return [...byCode.values()];
  })();

  const clientCouponPreview = previewCouponDiscount(
    couponCode,
    reservation?.subtotal ?? subtotal,
    knownCoupons,
    {
      now: couponClock,
      isLoading:
        collectedCouponsQuery.isLoading || availableCouponsQuery.isLoading,
    },
  );

  const serverQuote = quoteQuery.data;
  const couponPreview: CouponPreviewResult = (() => {
    const trimmed = couponCode.trim();
    if (!trimmed || !reservation) return clientCouponPreview;
    if (trimmed !== debouncedCouponCode || quoteQuery.isFetching) {
      return {
        status: "loading",
        code: trimmed,
        discountAmount: 0,
      };
    }
    if (serverQuote && serverQuote.couponValid !== null && serverQuote.couponValid !== undefined) {
      if (serverQuote.couponValid) {
        return {
          status: "applied",
          code: serverQuote.couponCode ?? trimmed,
          discountAmount: serverQuote.discountAmount,
          message: serverQuote.couponMessage ?? "Đã áp dụng mã giảm giá.",
        };
      }
      return {
        status: "unavailable",
        code: trimmed,
        discountAmount: 0,
        message: serverQuote.couponMessage ?? "Mã giảm giá không hợp lệ hoặc đã hết hạn.",
      };
    }
    return clientCouponPreview;
  })();

  const effectiveSubtotal = serverQuote?.subtotal ?? reservation?.subtotal ?? subtotal;
  const shippingFee = serverQuote?.shippingFee ?? shippingOptions[shippingMethod].fee;
  const effectiveDiscountAmount =
    serverQuote && couponCode.trim() === debouncedCouponCode
      ? serverQuote.discountAmount
      : couponPreview.discountAmount;

  const emailResult = contactEmailSchema.safeParse(
    contactEmail.trim() || (userId === null ? "" : undefined),
  );

  const emailError =
    emailTouched && !emailResult.success
      ? emailResult.error.issues[0]?.message
      : undefined;

  const [mode, setMode] = useState<"saved" | "manual">(
    userId === null ? "manual" : "saved",
  );
  const [selectedId, setSelectedId] = useState<ID | null>(null);
  const [manualValues, setManualValues] = useState<AddressFormValues | null>(
    null,
  );

  const selectedAddress = addresses.isSuccess
    ? addresses.data.find((item) => item.id === selectedId) ??
      addresses.data.find((item) => item.isDefault) ??
      addresses.data[0]
    : undefined;

  const emptyAddressBook =
    userId !== null && addresses.isSuccess && addresses.data.length === 0;

  const useManualAddress =
    userId === null || mode === "manual" || emptyAddressBook;

  const addressFields = useManualAddress
    ? manualValues
      ? toManualCheckoutAddress(manualValues)
      : null
    : selectedAddress
      ? { addressId: selectedAddress.id }
      : null;

  async function handlePlaceOrder(isSafeRetry = false) {
    if (submitting.current || busy || !canSubmit || reservationExpired) return;
    if (!isSafeRetry && outcomeUnknown) return;
    if (isSafeRetry && (!reservation || !idempotencyKey)) return;

    setEmailTouched(true);
    setSubmitError(null);
    setPaymentRedirectUrl(null);

    if (!addressFields) {
      setSubmitError("Vui lòng chọn hoặc xác nhận địa chỉ nhận hàng.");
      return;
    }
    if (!emailResult.success) {
      document.getElementById(emailId)?.focus();
      return;
    }

    const session = { userId, token: useSession.getState().token };
    const effectiveIdempotencyKey = isSafeRetry
      ? idempotencyKey ?? generateIdempotencyKey()
      : generateIdempotencyKey();
    setIdempotencyKey(effectiveIdempotencyKey);
    submitting.current = true;

    try {
      const payload = buildCheckoutRequest({
        source,
        address: addressFields,
        shippingMethod,
        paymentMethod,
        couponCode:
          couponPreview.status === "applied" ? couponPreview.code : couponCode,
        contactEmail: emailResult.data ?? "",
        isGuest: userId === null,
        checkoutSessionId: reservation?.sessionId,
        idempotencyKey: reservation ? effectiveIdempotencyKey : undefined,
      });
      const result = await placeOrder.mutateAsync({
        payload,
        session,
        source,
        idempotencyKey: reservation ? effectiveIdempotencyKey : undefined,
      });
      if (!mounted.current || !isCheckoutSessionCurrent(session)) return;

      const order = result.confirmation.order;
      setOutcomeUnknown(false);
      setCompleted(true);

      try {
        if (order.paymentMethod === PaymentMethod.VNPAY) {
          const url = getVnpayRedirectUrl(order);
          setPaymentRedirectUrl(url);
          window.location.assign(url);
          return;
        }

        await navigate(`/checkout/success/${order.orderId}`, {
          replace: true,
          state: result,
        });
      } catch {
        if (mounted.current) {
          setSubmitError(
            `Đơn ${order.orderId} đã được tạo nhưng chưa mở được trang tiếp theo. Vui lòng giữ lại mã đơn.`,
          );
        }
      }
    } catch (error) {
      if (!mounted.current) return;
      const unknown =
        error instanceof ApiError &&
        (error.status === 0 || error.status >= 500);
      setOutcomeUnknown(unknown);
      setSubmitError(
        unknown
          ? reservation
            ? "Kết nối bị gián đoạn. Bạn có thể bấm 'Kiểm tra & Thử lại an toàn' — hệ thống đảm bảo không tạo trùng đơn hàng."
            : "Chưa xác định được kết quả đặt hàng. Đơn có thể đã được tạo; hãy kiểm tra với cửa hàng trước khi đặt lại."
          : error instanceof Error
            ? error.message
            : "Không thể đặt hàng.",
      );
    } finally {
      submitting.current = false;
    }
  }

  const addressReady = Boolean(addressFields);
  const steps = [
    {
      num: "1",
      label: "Liên hệ & Địa chỉ",
      done: addressReady,
      active: !addressReady,
    },
    {
      num: "2",
      label: "Giao hàng & Thanh toán",
      done: completed,
      active: addressReady && !completed,
    },
    {
      num: "3",
      label: "Hoàn tất đơn",
      done: completed,
      active: completed,
    },
  ];

  return (
    <PageTransition>
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Thanh toán
            </h1>
          </div>

          <ol
            aria-label="Tiến trình đặt hàng"
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            {steps.map((step, index) => (
              <li key={step.num} className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium transition-colors ${
                    step.done
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                      : step.active
                        ? "border-primary/40 bg-primary/12 text-primary"
                        : "border-border/70 bg-card/60 text-muted-foreground"
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 aria-hidden="true" className="size-3.5" />
                  ) : (
                    <span className="tabular-nums font-semibold">
                      {step.num}.
                    </span>
                  )}
                  <span>{step.label}</span>
                </span>
                {index < steps.length - 1 && (
                  <span aria-hidden="true" className="hidden h-px w-4 bg-border sm:block" />
                )}
              </li>
            ))}
          </ol>
        </div>

        {reservation && !completed && (
          <ReservationCountdownBanner
            key={reservation.sessionId}
            expiresAt={reservation.expiresAt}
            serverTime={reservation.serverTime}
            isReacquiring={isReacquiring}
            reacquireError={reacquireError}
            reacquireIssues={reacquireIssues}
            onExpiredChange={setReservationExpired}
            onReacquire={onReacquire}
          />
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <legend className="sr-only">Thông tin đặt hàng</legend>

            <section className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
              />

              <div className="flex items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Mail aria-hidden="true" className="size-3.5" />
                </span>
                <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                  Thông tin liên hệ
                </h2>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={emailId}
                  className="block text-sm font-medium text-foreground"
                >
                  Email nhận thông tin đơn hàng
                  <span className="ml-1 font-normal text-muted-foreground">
                    {userId === null ? "(bắt buộc)" : "(không bắt buộc)"}
                  </span>
                </label>

                <input
                  id={emailId}
                  name="contactEmail"
                  type="email"
                  required={userId === null}
                  autoComplete="email"
                  placeholder="ban@example.com"
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  onBlur={() => setEmailTouched(true)}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={
                    emailError
                      ? `${emailId}-help ${emailId}-error`
                      : `${emailId}-help`
                  }
                  className="form-control"
                />

                <p
                  id={`${emailId}-help`}
                  className="text-xs leading-5 text-muted-foreground"
                >
                  {userId === null
                    ? "Chúng tôi gửi xác nhận và liên kết theo dõi đơn hàng đến email này. Bạn không cần tạo tài khoản."
                    : "Để trống để sử dụng email của tài khoản."}
                </p>

                {emailError && (
                  <p
                    id={`${emailId}-error`}
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {emailError}
                  </p>
                )}
              </div>
            </section>

            <section className="surface-elevated relative space-y-5 overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                    <MapPin aria-hidden="true" className="size-3.5" />
                  </span>
                  <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                    Địa chỉ nhận hàng
                  </h2>
                </div>

                {userId !== null && (
                  <div className="inline-flex rounded-xl border border-border/80 bg-background/70 p-1">
                    {(
                      [
                        { id: "saved", label: "Địa chỉ đã lưu" },
                        { id: "manual", label: "Nhập địa chỉ khác" },
                      ] as const
                    ).map((item) => {
                      const active = mode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setMode(item.id)}
                          className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                            active
                              ? "text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {active && (
                            <m.span
                              layoutId="checkout-address-mode"
                              transition={SPRING_INDICATOR}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-lg bg-primary shadow-sm"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {userId !== null && mode === "saved" && (
                <>
                  {addresses.isPending && (
                    <p role="status" className="text-sm text-muted-foreground">
                      Đang tải địa chỉ...
                    </p>
                  )}

                  {addresses.isError && (
                    <div className="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
                      <p role="alert" className="text-destructive">
                        {addresses.error.message}
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={addresses.isFetching}
                        onClick={() => void addresses.refetch()}
                      >
                        Thử lại
                      </Button>

                      <p className="text-xs text-muted-foreground">
                        Bạn cũng có thể chọn nhập địa chỉ khác.
                      </p>
                    </div>
                  )}

                  {emptyAddressBook && (
                    <p className="text-sm text-muted-foreground">
                      Bạn chưa lưu địa chỉ. Hãy nhập địa chỉ bên dưới.
                    </p>
                  )}

                  {addresses.isSuccess && addresses.data.length > 0 && (
                    <fieldset className="space-y-2.5">
                      <legend className="sr-only">
                        Chọn địa chỉ nhận hàng
                      </legend>

                      {addresses.data.map((address) => {
                        const checked = selectedAddress?.id === address.id;
                        return (
                          <label
                            key={address.id}
                            className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all duration-150 focus-within:ring-2 focus-within:ring-ring ${
                              checked
                                ? "border-primary bg-primary/10"
                                : "border-border/80 bg-background/60 hover:border-primary/40 hover:bg-background"
                            }`}
                          >
                            <input
                              type="radio"
                              name="delivery-address"
                              value={address.id}
                              checked={checked}
                              onChange={() => setSelectedId(address.id)}
                              className="mt-1 shrink-0 accent-primary"
                            />

                            <span className="min-w-0 flex-1 text-sm wrap-anywhere">
                              <span className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
                                <span>
                                  {address.fullName} · {address.phone}
                                </span>

                                {address.isDefault && (
                                  <span className="rounded-md border border-primary/30 bg-primary/12 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                                    Mặc định
                                  </span>
                                )}
                              </span>

                              <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                                {[
                                  address.specificAddress,
                                  address.ward,
                                  address.district,
                                  address.province,
                                ].join(", ")}
                              </span>
                            </span>

                            {checked && (
                              <CheckCircle2
                                aria-hidden="true"
                                className="mt-0.5 size-4 shrink-0 text-primary"
                              />
                            )}
                          </label>
                        );
                      })}
                    </fieldset>
                  )}
                </>
              )}

              <div hidden={!useManualAddress}>
                <AddressForm
                  initialValues={emptyAddressValues}
                  submitLabel="Xác nhận địa chỉ"
                  onSubmit={(values) => {
                    setManualValues(values);
                  }}
                  onValuesEdited={() => {
                    setManualValues(null);
                  }}
                />
              </div>

              {addressFields && (
                <m.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                  role="status"
                  className="space-y-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm wrap-anywhere"
                >
                  <p className="flex items-center gap-2 font-semibold text-emerald-400">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                    <span>Địa chỉ nhận hàng đã sẵn sàng.</span>
                  </p>

                  {"shippingAddress" in addressFields ? (
                    <p className="text-xs leading-5 text-foreground/90 sm:text-sm">
                      {addressFields.recipientName} ·{" "}
                      {addressFields.recipientPhone}
                      <br />
                      <span className="text-muted-foreground">
                        {addressFields.shippingAddress}
                      </span>
                    </p>
                  ) : selectedAddress ? (
                    <p className="text-xs leading-5 text-foreground/90 sm:text-sm">
                      {selectedAddress.fullName} · {selectedAddress.phone}
                      <br />
                      <span className="text-muted-foreground">
                        {[
                          selectedAddress.specificAddress,
                          selectedAddress.ward,
                          selectedAddress.district,
                          selectedAddress.province,
                        ].join(", ")}
                      </span>
                    </p>
                  ) : null}
                </m.div>
              )}
            </section>

            <section className="surface-elevated relative space-y-5 overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
              />

              <div className="flex items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Truck aria-hidden="true" className="size-3.5" />
                </span>
                <h2 className="text-base font-semibold tracking-tight sm:text-lg">
                  Giao hàng, Thanh toán &amp; Ưu đãi
                </h2>
              </div>

              <ShippingMethodSelector
                value={shippingMethod}
                onChange={setShippingMethod}
              />

              <div className="border-t border-border/60 pt-5">
                <PaymentMethodSelector
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                />
              </div>

              <div className="space-y-4 border-t border-border/60 pt-5">
                <CouponInput
                  value={couponCode}
                  onChange={setCouponCode}
                  preview={couponPreview}
                />
                <CollectedCouponPicker subtotal={effectiveSubtotal} value={couponCode} onChange={setCouponCode} />
              </div>
            </section>
          </fieldset>

          <aside className="space-y-4 lg:sticky lg:top-20">
            <div className="surface-elevated space-y-2.5 rounded-2xl border border-border/80 p-4 text-sm tabular-nums">
              {children}
            </div>

            <OrderSummaryPanel
              subtotal={effectiveSubtotal}
              shippingFee={shippingFee}
              discountAmount={effectiveDiscountAmount}
              couponCode={
                couponPreview.status === "applied"
                  ? couponPreview.code
                  : undefined
              }
              isReserved={Boolean(reservation && !reservationExpired)}
              isQuoting={quoteQuery.isFetching}
            />

            <div className="space-y-3">
              {submitError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>{submitError}</span>
                </p>
              )}

              {outcomeUnknown && reservation && idempotencyKey ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-12 w-full gap-2 rounded-xl border-primary/50 text-sm font-bold text-primary hover:bg-primary/10"
                  disabled={busy || !canSubmit || reservationExpired}
                  onClick={() => void handlePlaceOrder(true)}
                >
                  {placeOrder.isPending ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 motion-safe:animate-spin"
                    />
                  ) : (
                    <RefreshCw aria-hidden="true" className="size-4" />
                  )}
                  <span>
                    {placeOrder.isPending
                      ? "Đang kiểm tra & xử lý..."
                      : "Kiểm tra & Thử lại an toàn"}
                  </span>
                </Button>
              ) : (
                <Button
                  type="button"
                  className="btn-sheen min-h-12 w-full gap-2 rounded-xl text-sm font-bold"
                  disabled={busy || outcomeUnknown || !canSubmit || reservationExpired}
                  onClick={() => void handlePlaceOrder(false)}
                >
                  {completed ? (
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                  ) : placeOrder.isPending ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 motion-safe:animate-spin"
                    />
                  ) : (
                    <Lock aria-hidden="true" className="size-4" />
                  )}
                  <span>
                    {completed
                      ? "Đơn đã được tạo"
                      : reservationExpired
                        ? "Phiên giữ chỗ đã hết hạn"
                        : placeOrder.isPending
                          ? "Đang xử lý đơn hàng..."
                          : paymentMethod === PaymentMethod.VNPAY
                            ? "Đặt hàng và thanh toán VNPay"
                            : "Đặt hàng COD"}
                  </span>
                </Button>
              )}

              {submitError && paymentRedirectUrl && (
                <a
                  href={paymentRedirectUrl}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
                >
                  Mở cổng thanh toán cho đơn đã tạo
                </a>
              )}
            </div>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
