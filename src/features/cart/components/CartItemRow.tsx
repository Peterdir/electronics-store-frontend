import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";
import * as m from "motion/react-m";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { AnimatedNumber } from "@/shared/motion/AnimatedNumber";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import type { CartRow } from "../cartView.types";
import { CartIssueBanner } from "./CartIssueBanner";

export function CartItemRow({
  row,
  disabled,
  onQuantityChange,
  onRemove,
}: {
  row: CartRow;
  disabled: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipBlurCommit = useRef(false);

  function commitQuantity() {
    if (skipBlurCommit.current) {
      skipBlurCommit.current = false;
      setDraft(null);
      return;
    }

    if (draft === null) return;

    const parsed = Number(draft);
    setDraft(null);

    if (
      draft.trim() === "" ||
      !Number.isSafeInteger(parsed) ||
      row.stock < 1
    ) {
      return;
    }

    const next = Math.max(1, Math.min(parsed, row.stock));
    if (next !== row.quantity) onQuantityChange(next);
  }

  function prepareButtonClick() {
    if (document.activeElement === inputRef.current) {
      skipBlurCommit.current = true;
    }
  }

  function changeWithButton(quantity: number) {
    skipBlurCommit.current = false;
    setDraft(null);
    onQuantityChange(quantity);
  }

  function removeWithButton() {
    skipBlurCommit.current = false;
    setDraft(null);
    onRemove();
  }

  const attributes = row.attributes ? Object.entries(row.attributes) : [];

  return (
    <m.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, scale: 0.98 }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className={`surface-elevated space-y-3 rounded-2xl border p-4 transition-colors duration-200 ${
        row.issue
          ? "border-destructive/40"
          : "border-border/80 hover:border-primary/35"
      }`}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          {row.imageUrl && !imageFailed ? (
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-gradient-to-b from-muted/40 to-muted/80 p-1.5">
              <img
                src={row.imageUrl}
                alt={row.name}
                onError={() => setImageFailed(true)}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex size-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-border/60 bg-muted/60 text-[11px] text-muted-foreground">
              <ImageOff aria-hidden="true" className="size-4 opacity-60" />
              <span>Chưa có ảnh</span>
            </div>
          )}

          <div className="min-w-0 space-y-1.5 wrap-anywhere">
            {row.productId ? (
              <Link
                to={`/products/${row.productId}`}
                className="line-clamp-2 font-semibold leading-5 text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                {row.name}
              </Link>
            ) : (
              <span className="line-clamp-2 font-semibold leading-5 text-foreground">
                {row.name}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                SKU: {row.sku}
              </span>
              {attributes.map(([key, value]) => (
                <span
                  key={key}
                  className="rounded-md border border-border/60 bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                >
                  {key}: {String(value)}
                </span>
              ))}
            </div>

            <p className="text-xs font-medium tabular-nums text-muted-foreground">
              {formatVND(row.unitPrice)} / sản phẩm
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 border-t border-border/60 pt-3 lg:w-auto lg:justify-end lg:border-t-0 lg:pt-0">
          <div className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-border/80 bg-background/80 p-0.5">
            <button
              type="button"
              aria-label={`Giảm số lượng ${row.name}`}
              disabled={disabled || row.quantity <= 1 || row.stock < 1}
              onPointerDown={prepareButtonClick}
              onClick={() =>
                changeWithButton(Math.min(row.quantity - 1, row.stock))
              }
              className="grid size-8 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="size-3.5" />
            </button>

            <input
              ref={inputRef}
              type="number"
              inputMode="numeric"
              min={1}
              max={row.stock}
              step={1}
              aria-label={`Số lượng ${row.name}`}
              disabled={disabled || row.stock < 1}
              value={draft ?? String(row.quantity)}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitQuantity}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") setDraft(null);
              }}
              className="h-8 w-11 appearance-[textfield] bg-transparent text-center text-sm font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <button
              type="button"
              aria-label={`Tăng số lượng ${row.name}`}
              disabled={disabled || row.quantity >= row.stock}
              onPointerDown={prepareButtonClick}
              onClick={() => changeWithButton(row.quantity + 1)}
              className="grid size-8 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="size-3.5" />
            </button>
          </div>

          <AnimatedNumber
            value={row.subtotal}
            format={formatVND}
            className="ml-auto whitespace-nowrap text-right text-base font-bold tabular-nums text-foreground lg:min-w-28"
          />

          <button
            type="button"
            aria-label={`Xóa ${row.name} khỏi giỏ`}
            title="Xóa khỏi giỏ"
            disabled={disabled}
            onPointerDown={prepareButtonClick}
            onClick={removeWithButton}
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <CartIssueBanner row={row} />
    </m.li>
  );
}
