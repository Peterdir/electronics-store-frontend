import * as m from "motion/react-m";
import { SPRING_INDICATOR } from "@/shared/motion/presets";
import type { VariantResponse } from "../types";

interface VariantSelectorProps {
  variants: VariantResponse[];
  selectedVariant: VariantResponse | undefined;
  visibleKeys: string[];
  onSelect: (key: string, value: string) => void;
  getDisabledReason: (key: string, value: string) => string | undefined;
}

export function VariantSelector({
  variants,
  selectedVariant,
  visibleKeys,
  onSelect,
  getDisabledReason,
}: VariantSelectorProps) {
  return (
    <div className="space-y-4">
      {visibleKeys.map((key) => {
        const values = [
          ...new Set(
            variants
              .map((variant) => variant.attributes?.[key])
              .filter((value) => value !== undefined)
              .map(String),
          ),
        ];

        const label = ["color", "colour", "màu", "màu sắc"].includes(
          key.toLocaleLowerCase("vi"),
        )
          ? "Màu sắc"
          : "Dung lượng";

        const selectedValue = selectedVariant?.attributes?.[key];

        return (
          <fieldset key={key} className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground">
              {label}
              {selectedValue !== undefined && (
                <span className="ml-1.5 font-semibold text-foreground">
                  : {String(selectedValue)}
                </span>
              )}
            </legend>

            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const disabledReason = getDisabledReason(key, value);
                const selected = String(selectedValue) === value;

                return (
                  <button
                    key={value}
                    type="button"
                    disabled={disabledReason !== undefined}
                    aria-pressed={selected}
                    onClick={() => onSelect(key, value)}
                    className={`relative min-h-10 overflow-hidden rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected
                        ? "border-transparent text-primary"
                        : "border-border/80 bg-background/60 text-foreground enabled:hover:border-primary/40 enabled:hover:bg-background"
                    }`}
                  >
                    {selected && (
                      <m.span
                        layoutId={`variant-selected-${key}`}
                        transition={SPRING_INDICATOR}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl border border-primary bg-primary/12 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.08)]"
                      />
                    )}
                    <span className="relative z-10 block">{value}</span>

                    {disabledReason && (
                      <span className="relative z-10 mt-0.5 block text-[11px] text-muted-foreground">
                        {disabledReason}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
