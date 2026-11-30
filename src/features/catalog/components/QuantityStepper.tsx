import { Minus, Plus } from "lucide-react";
import { useState } from "react";

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export function QuantityStepper({
  value,
  max,
  onChange,
}: QuantityStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const disabled = max < 1;

  function commit() {
    if (draft === null) return;

    if (disabled) {
      setDraft(null);
      return;
    }

    const parsed = Number(draft);
    const next = Number.isFinite(parsed)
      ? Math.max(1, Math.min(Math.trunc(parsed), max))
      : value;

    onChange(next);
    setDraft(null);
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor="product-quantity" className="block text-xs font-medium text-muted-foreground">
        Số lượng
      </label>

      <div className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-background/80 p-1">
        <button
          type="button"
          aria-label="Giảm số lượng"
          disabled={disabled || value <= 1}
          onClick={() => {
            setDraft(null);
            onChange(value - 1);
          }}
          className="flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <Minus aria-hidden="true" className="size-3.5" />
        </button>

        <input
          id="product-quantity"
          type="number"
          inputMode="numeric"
          min={disabled ? 0 : 1}
          max={max}
          step={1}
          disabled={disabled}
          value={disabled ? 0 : (draft ?? value)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="w-12 appearance-[textfield] bg-transparent text-center text-sm font-semibold tabular-nums outline-none disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />

        <button
          type="button"
          aria-label="Tăng số lượng"
          disabled={disabled || value >= max}
          onClick={() => {
            setDraft(null);
            onChange(value + 1);
          }}
          className="flex size-8 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <Plus aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
