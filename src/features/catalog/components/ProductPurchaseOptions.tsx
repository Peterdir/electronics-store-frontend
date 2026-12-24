import { Check, LoaderCircle, ShoppingCart, Zap } from "lucide-react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { formatVND } from "@/lib/format";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import type { ProductDetailsResponse, VariantResponse } from "../types";
import { VariantSelector } from "./VariantSelector";
import { StockIndicator } from "./StockIndicator";
import { QuantityStepper } from "./QuantityStepper";
import { toast } from "sonner";
import { useCart } from "@/features/cart/useCart";
import { useNavigate } from "react-router";
import { useSession } from "@/shared/auth/session.store";
import { isExpired } from "@/shared/auth/jwt";

interface ProductPurchaseOptionsProps {
  product: ProductDetailsResponse;
  selectedVariantId: string | null;
  onVariantChange: (variantId: string) => void;
}

function findAttributeKey(
  variants: VariantResponse[],
  names: string[],
): string | undefined {
  const keys = [
    ...new Set(
      variants.flatMap((variant) => Object.keys(variant.attributes ?? {})),
    ),
  ];

  return keys.find((key) => names.includes(key.toLocaleLowerCase("vi")));
}

export function ProductPurchaseOptions({
  product,
  selectedVariantId,
  onVariantChange,
}: ProductPurchaseOptionsProps) {
  const cart = useCart();
  const navigate = useNavigate();
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id);

  const variants = (product.variants ?? []).filter(
    (variant) => variant.status === "ACTIVE",
  );

  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    variants.find((variant) => variant.stock > 0) ??
    variants[0];

  const colorKey = findAttributeKey(variants, [
    "color",
    "colour",
    "màu",
    "màu sắc",
  ]);

  const storageKey = findAttributeKey(variants, [
    "storage",
    "dung lượng",
    "bộ nhớ",
  ]);

  const isPhone =
    product.categoryName?.trim().toLocaleLowerCase("vi") === "điện thoại";

  const visibleKeys = [
    colorKey,
    isPhone ? storageKey : undefined,
  ].filter((key): key is string => key !== undefined);

  function getCandidates(key: string, value: string): VariantResponse[] {
    const matchingValue = variants.filter(
      (variant) => String(variant.attributes?.[key]) === value,
    );

    if (key === colorKey || !selectedVariant) {
      return matchingValue;
    }

    return matchingValue.filter((variant) =>
      visibleKeys.every(
        (otherKey) =>
          otherKey === key ||
          String(variant.attributes?.[otherKey]) ===
            String(selectedVariant.attributes?.[otherKey]),
      ),
    );
  }

  function getDisabledReason(
    key: string,
    value: string,
  ): string | undefined {
    const candidates = getCandidates(key, value);

    if (candidates.length === 0) {
      return "Không có phiên bản";
    }

    if (!candidates.some((variant) => variant.stock > 0)) {
      return "Hết hàng";
    }

    return undefined;
  }

  function handleSelect(key: string, value: string) {
    if (getDisabledReason(key, value) !== undefined) return;

    const candidates = getCandidates(key, value);

    const matchesCurrentSelection = (variant: VariantResponse) =>
      visibleKeys.every(
        (otherKey) =>
          otherKey === key ||
          String(variant.attributes?.[otherKey]) ===
            String(selectedVariant?.attributes?.[otherKey]),
      );

    const next =
      candidates.find(
        (variant) =>
          variant.stock > 0 && matchesCurrentSelection(variant),
      ) ??
      candidates.find((variant) => variant.stock > 0) ??
      candidates.find(matchesCurrentSelection) ??
      candidates[0];

    if (!next) return;

    onVariantChange(next.id);

    setQuantity((current) =>
      next.stock > 0
        ? Math.max(1, Math.min(current, next.stock))
        : 0,
    );
  }

  async function handleAddToCart() {
    if (!selectedVariant || displayedQuantity < 1 || cart.isAdding) return;
    if (selectedVariant.status !== "ACTIVE") return;

    try {
      const result = await cart.addItem({
        variantId: selectedVariant.id,
        quantity: displayedQuantity,
        snapshot: {
          productId: product.id,
          name: product.name,
          sku: selectedVariant.sku,
          price: selectedVariant.price,
          image: selectedVariant.imageUrl ?? product.images?.[0] ?? null,
          attributes: selectedVariant.attributes,
          stock: selectedVariant.stock,
        },
      });

      if (result.ok) {
        toast.success("Đã thêm vào giỏ hàng.", { duration: 1000 });
        setJustAdded(true);
        if (addedTimerRef.current !== null) {
          window.clearTimeout(addedTimerRef.current);
        }
        addedTimerRef.current = window.setTimeout(() => {
          setJustAdded(false);
        }, 1400);
      } else if (result.reason === "out-of-stock") {
        toast.error("Sản phẩm đã hết hàng.");
      } else if (result.reason === "exceeds-stock") {
        toast.warning(
          `Bạn chỉ có thể thêm ${result.remaining ?? 0} sản phẩm nữa.`,
        );
      } else {
        toast.error("Không thể thêm sản phẩm vào giỏ.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Không thể kết nối giỏ hàng.",
      );
    }
  }

  const displayedQuantity =
    selectedVariant && selectedVariant.stock > 0
      ? Math.max(1, Math.min(quantity, selectedVariant.stock))
      : 0;

  const canBuyNow =
    Boolean(selectedVariant) &&
    displayedQuantity > 0 &&
    !cart.isMerging &&
    (!token || (Boolean(userId) && !isExpired(token)));

  function handleBuyNow() {
    if (!canBuyNow || !selectedVariant) return;

    navigate("/checkout?source=buy-now", {
      state: {
        startedUserId: token ? userId : null,
        directItems: [
          {
            productVariantId: selectedVariant.id,
            quantity: displayedQuantity,
          },
        ],
        snapshot: {
          productId: product.id,
          productName: product.name,
          sku: selectedVariant.sku,
          unitPrice: selectedVariant.price,
          imageUrl:
            selectedVariant.imageUrl ?? product.images?.[0] ?? null,
          availableStock: selectedVariant.stock,
        },
      },
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-border/70 bg-background/60 px-4 py-3">
        <AnimatedNumber
          value={selectedVariant?.price ?? product.basePrice}
          format={formatVND}
          className="text-2xl font-bold tracking-tight tabular-nums text-primary sm:text-3xl"
        />
        {selectedVariant?.sku && (
          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
            SKU: {selectedVariant.sku}
          </span>
        )}
      </div>

      <VariantSelector
        variants={variants}
        selectedVariant={selectedVariant}
        visibleKeys={visibleKeys}
        onSelect={handleSelect}
        getDisabledReason={getDisabledReason}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <QuantityStepper
          value={displayedQuantity}
          max={selectedVariant?.stock ?? 0}
          onChange={setQuantity}
        />
        <StockIndicator variant={selectedVariant} />
      </div>

      <div className="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleAddToCart()}
          disabled={!selectedVariant || displayedQuantity < 1 || cart.isAdding}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-all duration-200 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
            justAdded
              ? "border-emerald-500/50 bg-emerald-500/12 text-emerald-400"
              : "border-primary/45 bg-primary/8 text-primary enabled:hover:border-primary/70 enabled:hover:bg-primary/15"
          }`}
        >
          {cart.isAdding ? (
            <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
          ) : justAdded ? (
            <m.span
              key="added-check"
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={SPRING_SNAPPY}
              className="inline-flex"
            >
              <Check aria-hidden="true" className="size-4" />
            </m.span>
          ) : (
            <ShoppingCart aria-hidden="true" className="size-4" />
          )}
          <span>
            {cart.isMerging
              ? "Đang đồng bộ giỏ hàng…"
              : cart.isAdding
                ? "Đang thêm..."
                : justAdded
                  ? "Đã thêm vào giỏ"
                  : "Thêm vào giỏ"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!canBuyNow}
          className="btn-sheen inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_8px_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)] transition-all duration-200 enabled:hover:bg-primary/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          <Zap aria-hidden="true" className="size-4" />
          <span>Mua ngay</span>
        </button>
      </div>
    </div>
  );
}
