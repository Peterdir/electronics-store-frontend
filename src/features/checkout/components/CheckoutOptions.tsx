import { Select } from "@base-ui/react/select";
import {
  AlertCircle,
  Banknote,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Tag,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useId } from "react";
import type { CouponPreviewResult } from "@/features/coupons/types";
import { formatVND } from "@/lib/format";
import {
  EASE_OUT_EXPO,
  SPRING_INDICATOR,
  SPRING_SNAPPY,
} from "@/shared/motion/presets";
import { PaymentMethod } from "@/shared/types/enums";
import { shippingOptions, type ShippingMethod } from "../checkoutOptions";

interface ShippingMethodSelectorProps {
  value: ShippingMethod;
  onChange: (value: ShippingMethod) => void;
}

export function ShippingMethodSelector({
  value,
  onChange,
}: ShippingMethodSelectorProps) {
  const methods: ShippingMethod[] = ["STANDARD", "EXPRESS"];
  const selectedOption = shippingOptions[value];
  const ShippingIcon = value === "EXPRESS" ? Zap : Truck;

  return (
    <Select.Root<ShippingMethod>
      name="shippingMethod"
      value={value}
      onValueChange={(method) => {
        if (method !== null) onChange(method);
      }}
    >
      <div className="space-y-2">
        <Select.Label className="block text-sm font-semibold text-foreground">
          Phương thức giao hàng
        </Select.Label>

        <Select.Trigger className="group inline-flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-left text-sm shadow-sm outline-none transition-colors hover:border-primary/45 hover:bg-accent/30 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 data-[popup-open]:border-primary/60 data-[popup-open]:bg-accent/30 sm:max-w-sm motion-reduce:transition-none">
          <ShippingIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          <Select.Value className="min-w-0 flex-1 truncate font-medium">
            {selectedOption.label}
          </Select.Value>
          <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">
            {formatVND(selectedOption.fee)}
          </span>
          <Select.Icon className="shrink-0 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180 motion-reduce:transition-none">
            <ChevronDown aria-hidden="true" className="size-3.5" />
          </Select.Icon>
        </Select.Trigger>
      </div>

      <Select.Portal>
        <Select.Positioner
          align="start"
          sideOffset={8}
          alignItemWithTrigger={false}
          className="z-50"
        >
          <Select.Popup className="surface-glass w-[var(--anchor-width)] max-w-[var(--available-width)] origin-[var(--transform-origin)] overflow-hidden rounded-2xl border border-border/80 p-1.5 text-popover-foreground shadow-2xl transition-[opacity,transform] duration-150 ease-out data-[starting-style]:-translate-y-1 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:-translate-y-1 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:transition-none">
            <Select.List>
              {methods.map((method) => {
                const option = shippingOptions[method];
                const OptionIcon = method === "EXPRESS" ? Zap : Truck;

                return (
                  <Select.Item
                    key={method}
                    value={method}
                    label={option.label}
                    className="group flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm outline-none transition-colors data-[highlighted]:bg-accent/70 data-[highlighted]:text-accent-foreground data-[selected]:text-primary motion-reduce:transition-none"
                  >
                    <OptionIcon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground group-data-[selected]:text-primary"
                    />
                    <Select.ItemText className="min-w-0 flex-1">
                      <span className="block font-medium">{option.label}</span>
                      <span className="block text-xs tabular-nums text-muted-foreground">
                        {formatVND(option.fee)}
                      </span>
                    </Select.ItemText>
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      <Select.ItemIndicator>
                        <Check aria-hidden="true" className="size-4 text-primary" />
                      </Select.ItemIndicator>
                    </span>
                  </Select.Item>
                );
              })}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

const paymentMethods = [
  {
    value: PaymentMethod.COD,
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Thanh toán trực tiếp bằng tiền mặt khi nhận thiết bị",
    icon: Banknote,
  },
  {
    value: PaymentMethod.VNPAY,
    label: "Thanh toán qua VNPay",
    description: "VNPAY-QR, thẻ ATM nội địa hoặc thẻ Visa/Mastercard",
    icon: CreditCard,
  },
];

export function PaymentMethodSelector({
  value,
  onChange,
}: PaymentMethodSelectorProps) {
  const name = useId();

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-foreground">
        Phương thức thanh toán
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const selected = value === method.value;

          return (
            <label
              key={method.value}
              className={`relative flex cursor-pointer items-start gap-3 overflow-hidden rounded-xl border p-4 transition-colors duration-200 focus-within:ring-2 focus-within:ring-ring ${
                selected
                  ? "border-transparent"
                  : "border-border/80 bg-background/60 hover:border-primary/40 hover:bg-background"
              }`}
            >
              {selected && (
                <m.span
                  layoutId="checkout-payment-active"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl border border-primary bg-primary/10 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.08)]"
                />
              )}

              <input
                type="radio"
                name={name}
                value={method.value}
                checked={selected}
                onChange={() => onChange(method.value)}
                className="sr-only"
              />

              <span
                className={`relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  selected
                    ? "border-primary/40 bg-primary/15 text-primary"
                    : "border-border/70 bg-muted/60 text-muted-foreground"
                }`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>

              <span className="relative z-10 min-w-0 flex-1 space-y-1">
                <span className="block text-sm font-semibold leading-5 text-foreground">
                  {method.label}
                </span>
                <span className="block text-xs leading-4 text-muted-foreground">
                  {method.description}
                </span>
              </span>

              <span className="relative z-10 flex size-5 shrink-0 items-center justify-center">
                {selected ? (
                  <m.span
                    key="checked"
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={SPRING_SNAPPY}
                    className="inline-flex text-primary"
                  >
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                  </m.span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-4 rounded-full border border-border"
                  />
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface CouponInputProps {
  value: string;
  onChange: (value: string) => void;
  preview?: CouponPreviewResult;
}

export function CouponInput({ value, onChange, preview }: CouponInputProps) {
  const id = useId();
  const hasCoupon = value.trim().length > 0;
  const status = preview?.status ?? (hasCoupon ? "unverified" : "none");

  const statusBadge =
    status === "applied" && preview?.status === "applied"
      ? {
          key: "coupon-applied",
          className:
            "border-emerald-500/35 bg-emerald-500/12 text-emerald-400",
          icon: <Check aria-hidden="true" className="size-3" />,
          label: `Giảm ${formatVND(preview.discountAmount)}`,
        }
      : status === "min-order-not-met" || status === "unavailable"
        ? {
            key: "coupon-ineligible",
            className: "border-amber-500/35 bg-amber-500/12 text-amber-400",
            icon: <AlertCircle aria-hidden="true" className="size-3" />,
            label: "Chưa đủ điều kiện",
          }
        : hasCoupon
          ? {
              key: "coupon-ready",
              className: "border-primary/30 bg-primary/10 text-primary",
              icon: <Check aria-hidden="true" className="size-3" />,
              label:
                status === "loading" ? "Đang kiểm tra…" : "Sẽ kiểm tra khi đặt",
            }
          : null;

  const helperText =
    preview && preview.status !== "none" && preview.status !== "loading"
      ? preview.message
      : status === "loading"
        ? "Đang kiểm tra thông tin mã giảm giá…"
        : "Nhập hoặc chọn mã giảm giá để xem số tiền được giảm ngay trong tổng tạm tính.";

  const helperClassName =
    status === "applied"
      ? "text-xs font-medium leading-5 text-emerald-400"
      : status === "min-order-not-met" || status === "unavailable"
        ? "text-xs font-medium leading-5 text-amber-400"
        : "text-xs leading-5 text-muted-foreground";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-semibold text-foreground">
          Mã giảm giá
        </label>

        <AnimatePresence mode="wait">
          {statusBadge && (
            <m.span
              key={statusBadge.key}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tabular-nums ${statusBadge.className}`}
            >
              {statusBadge.icon}
              {statusBadge.label}
            </m.span>
          )}
        </AnimatePresence>
      </div>

      <div className="relative flex items-center">
        <Tag
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
        />
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder="Nhập mã nếu có"
          aria-describedby={`${id}-help`}
          className="form-control pl-10 pr-10"
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Xóa mã giảm giá"
            className="absolute right-2.5 flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        )}
      </div>

      <p
        id={`${id}-help`}
        role={
          status === "min-order-not-met" || status === "unavailable"
            ? "status"
            : undefined
        }
        aria-live="polite"
        className={helperClassName}
      >
        {helperText}
      </p>
    </div>
  );
}
