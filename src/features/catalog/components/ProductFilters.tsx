import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect, useEffectEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ID } from "@/shared/types/common";
import { ActiveStatus, ProductSort } from "@/shared/types/enums";
import { useCategoryPriceBounds, useGetBrands } from "../queries";
import type { CategoryResponse } from "../types";
import { buildCategoryPriceRanges, parsePriceRange, type PriceRange } from "../priceFilters";

export interface ProductFilterValues {
  categoryId?: ID;
  brandId?: ID;
  minPrice?: number;
  maxPrice?: number;
  sort: ProductSort;
}

interface ProductFiltersProps {
  values: ProductFilterValues;
  categories: CategoryResponse[];
  onChange: (values: ProductFilterValues, options?: { replace?: boolean }) => void;
}

interface PriceDraft {
  minPrice: string;
  maxPrice: string;
}

function formatPriceInput(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

const fieldControlClass =
  "h-9 w-full rounded-lg border border-input bg-background/80 px-2.5 text-sm text-foreground transition-colors hover:border-border focus-visible:border-primary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50";

export function ProductFilters({ values, categories, onChange }: ProductFiltersProps) {
  const brandsQuery = useGetBrands(values.categoryId);
  const boundsQuery = useCategoryPriceBounds(values.categoryId);
  const priceErrorId = useId();
  const bounds = boundsQuery.data;
  const brands = brandsQuery.data?.filter((brand) => brand.status === ActiveStatus.ACTIVE) ?? [];
  const priceRanges = bounds ? buildCategoryPriceRanges(bounds) : [];
  const pricesDisabled = !bounds;

  const [priceDraft, setPriceDraft] = useState<PriceDraft | null>(null);
  const [previousPrices, setPreviousPrices] = useState({
    minPrice: values.minPrice,
    maxPrice: values.maxPrice,
  });

  if (previousPrices.minPrice !== values.minPrice || previousPrices.maxPrice !== values.maxPrice) {
    setPreviousPrices({ minPrice: values.minPrice, maxPrice: values.maxPrice });
    setPriceDraft(null);
  }

  const minPrice = priceDraft?.minPrice ?? String(values.minPrice ?? bounds?.minPrice ?? "");
  const maxPrice = priceDraft?.maxPrice ?? String(values.maxPrice ?? bounds?.maxPrice ?? "");
  const parsedPrices = parsePriceRange(minPrice, maxPrice);
  const priceError = parsedPrices.valid ? null : parsedPrices.error;

  const activeFilterCount =
    Number(Boolean(values.brandId)) +
    Number(values.minPrice !== undefined || values.maxPrice !== undefined) +
    Number(values.sort !== ProductSort.NEWEST);

  function applyPriceRange(range: Pick<PriceRange, "minPrice" | "maxPrice">, replace = false) {
    const nextMinPrice = range.minPrice === bounds?.minPrice ? undefined : range.minPrice;
    const nextMaxPrice = range.maxPrice === bounds?.maxPrice ? undefined : range.maxPrice;

    if (nextMinPrice === values.minPrice && nextMaxPrice === values.maxPrice) return;
    onChange({ ...values, minPrice: nextMinPrice, maxPrice: nextMaxPrice }, { replace });
  }

  const applyDraftPrices = useEffectEvent(() => {
    const result = parsePriceRange(minPrice, maxPrice);
    if (result.valid) applyPriceRange(result, true);
  });

  useEffect(() => {
    if (!priceDraft || priceError || pricesDisabled) return;
    const timeoutId = window.setTimeout(() => applyDraftPrices(), 350);
    return () => window.clearTimeout(timeoutId);
  }, [priceDraft, priceError, pricesDisabled]);

  function changePrice(field: keyof PriceDraft, input: string) {
    const rawValue = input.replace(/\./g, "");
    if (!/^\d*$/.test(rawValue)) return;
    setPriceDraft({ minPrice, maxPrice, [field]: rawValue });
  }

  function clearFilters() {
    setPriceDraft(null);
    onChange({ categoryId: values.categoryId, sort: ProductSort.NEWEST });
  }

  return (
    <div className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-border/80 p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
      />

      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
            <SlidersHorizontal aria-hidden="true" className="size-3.5" />
          </span>
          <span className="text-sm font-semibold text-foreground">Bộ lọc</span>
        </div>

        {activeFilterCount > 0 && (
          <span className="rounded-md bg-primary/12 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary">
            {activeFilterCount} đang bật
          </span>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Danh mục</span>
          <select
            value={values.categoryId ?? ""}
            onChange={(event) => {
              setPriceDraft(null);
              onChange({
                ...values,
                categoryId: event.target.value || undefined,
                brandId: undefined,
                minPrice: undefined,
                maxPrice: undefined,
              });
            }}
            className={fieldControlClass}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Thương hiệu</span>
          <select
            value={values.brandId ?? ""}
            onChange={(event) => onChange({ ...values, brandId: event.target.value || undefined })}
            disabled={brandsQuery.isPending || brandsQuery.isError}
            className={fieldControlClass}
          >
            <option value="">Tất cả thương hiệu</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>{brand.name}</option>
            ))}
          </select>
        </label>

        {priceRanges.length > 0 && (
          <fieldset className="space-y-2 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <legend className="text-xs font-medium text-muted-foreground">Khoảng giá</legend>
              <span className="text-[11px] text-muted-foreground/80">Chọn một mức</span>
            </div>
            <div className="space-y-1.5">
              {priceRanges.map((range) => {
                const rangeMin = range.minPrice === bounds?.minPrice ? undefined : range.minPrice;
                const rangeMax = range.maxPrice === bounds?.maxPrice ? undefined : range.maxPrice;
                const checked = !priceDraft && values.minPrice === rangeMin && values.maxPrice === rangeMax;

                return (
                  <label
                    key={range.label}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-xs transition-all duration-150 ${
                      checked
                        ? "border-primary/45 bg-primary/10 font-medium text-foreground"
                        : "border-border/60 bg-background/40 text-muted-foreground hover:border-border hover:text-foreground"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        setPriceDraft(null);
                        applyPriceRange(event.target.checked ? range : {});
                      }}
                      className="size-3.5 shrink-0 accent-primary"
                    />
                    <span className="min-w-0 flex-1 leading-4">{range.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-1">
          {(["minPrice", "maxPrice"] as const).map((field) => (
            <label key={field} className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">
                {field === "minPrice" ? "Giá từ" : "Giá đến"}
              </span>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatPriceInput(field === "minPrice" ? minPrice : maxPrice)}
                  onChange={(event) => changePrice(field, event.target.value)}
                  disabled={pricesDisabled}
                  aria-invalid={Boolean(priceError)}
                  aria-describedby={priceError ? priceErrorId : undefined}
                  className={`${fieldControlClass} pr-7 text-right tabular-nums`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-muted-foreground">
                  ₫
                </span>
              </div>
            </label>
          ))}
        </div>

        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">Sắp xếp</span>
          <select
            value={values.sort}
            onChange={(event) => onChange({ ...values, sort: event.target.value as ProductSort })}
            className={fieldControlClass}
          >
            <option value={ProductSort.NEWEST}>Mới nhất</option>
            <option value={ProductSort.PRICE_ASC}>Giá tăng dần</option>
            <option value={ProductSort.PRICE_DESC}>Giá giảm dần</option>
            <option value={ProductSort.RATING_DESC}>Đánh giá cao</option>
            <option value={ProductSort.NAME_ASC}>Tên A–Z</option>
          </select>
        </label>
      </div>

      {boundsQuery.isPending && (
        <p role="status" className="text-xs text-muted-foreground">Đang tải khoảng giá…</p>
      )}
      {boundsQuery.isError && (
        <div role="alert" className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs">
          <p>Không tải được khoảng giá của danh mục.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void boundsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}
      {boundsQuery.isSuccess && bounds === null && (
        <p className="text-xs text-muted-foreground">Danh mục chưa có sản phẩm để chọn khoảng giá.</p>
      )}
      {brandsQuery.isPending && (
        <p role="status" className="text-xs text-muted-foreground">Đang tải thương hiệu…</p>
      )}
      {brandsQuery.isError && (
        <div role="alert" className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs">
          <p>Không tải được thương hiệu.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void brandsQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}
      {priceError && (
        <p id={priceErrorId} role="alert" className="text-xs text-destructive">
          {priceError}
        </p>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={clearFilters}
        className="w-full gap-1.5 border-border/80"
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        Xóa lọc
      </Button>
    </div>
  );
}
