import { ArrowRight, CheckCircle2, Eye, ImageOff, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { Reveal } from "@/shared/motion/Reveal";
import type { ID } from "@/shared/types/common";
import type { ProductCompareResponse } from "../types";

interface CompareTableProps {
  products: ProductCompareResponse[];
  onRemove?: (id: ID) => void;
}

function CompareImage({
  src,
  name,
}: {
  src: string | null;
  name: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-28 w-full flex-col items-center justify-center gap-1 rounded-xl border border-border/60 bg-muted/50 text-xs text-muted-foreground">
        <ImageOff aria-hidden="true" className="size-5 opacity-60" />
        <span>Chưa có ảnh</span>
      </div>
    );
  }

  return (
    <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-gradient-to-b from-muted/40 to-muted/80 p-2">
      <img
        src={src}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
      />
    </div>
  );
}

function normalizeValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).trim();
}

function hasDifference(values: string[]): boolean {
  return new Set(values).size > 1;
}

export function CompareTable({ products, onRemove }: CompareTableProps) {
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const specificationKeys = [
    ...new Set(
      products.flatMap((product) =>
        Object.keys(product.specification ?? {}),
      ),
    ),
  ];

  const diffKeySet = new Set(
    specificationKeys.filter((key) =>
      hasDifference(
        products.map((product) => normalizeValue(product.specification?.[key])),
      ),
    ),
  );

  const diffSpecCount = diffKeySet.size;
  const minPrice = Math.min(...products.map((product) => product.basePrice));
  const hasDifferentPrices =
    new Set(products.map((product) => product.basePrice)).size > 1;
  const hasDifferentBrands = hasDifference(
    products.map((product) => normalizeValue(product.brandName)),
  );

  const filteredSpecKeys = onlyDifferences
    ? specificationKeys.filter((key) => diffKeySet.has(key))
    : specificationKeys;

  const showBrandRow = !onlyDifferences || hasDifferentBrands;
  const showCategoryRow = !onlyDifferences;
  const hasAnyVisibleDiff =
    hasDifferentPrices || hasDifferentBrands || filteredSpecKeys.length > 0;

  return (
    <Reveal direction="up" distance={14} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
          <span>
            So sánh{" "}
            <strong className="font-semibold tabular-nums text-foreground">
              {products.length}
            </strong>{" "}
            sản phẩm •{" "}
            <strong className="font-semibold tabular-nums text-primary">
              {diffSpecCount}
            </strong>{" "}
            thông số khác nhau
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
            />
            Khác biệt
          </span>
        </div>

        <button
          type="button"
          aria-pressed={onlyDifferences}
          onClick={() => setOnlyDifferences((current) => !current)}
          className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-ring ${
            onlyDifferences
              ? "border-primary/50 bg-primary/12 text-primary"
              : "border-border/80 bg-background/60 text-muted-foreground hover:border-primary/35 hover:text-foreground"
          }`}
        >
          <Eye aria-hidden="true" className="size-3.5" />
          <span>Chỉ hiện điểm khác biệt</span>
        </button>
      </div>

      <div className="surface-elevated relative overflow-hidden rounded-2xl border border-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-primary/35 via-primary/10 to-transparent"
        />

        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <caption className="sr-only">So sánh sản phẩm</caption>

            <thead>
              <tr className="border-b border-border/70 bg-muted/35">
                <th
                  scope="col"
                  className="sticky left-0 z-10 min-w-40 bg-card/95 p-4 align-bottom text-xs font-semibold tracking-wider text-muted-foreground uppercase backdrop-blur-sm"
                >
                  Tiêu chí
                </th>

                {products.map((product) => (
                  <th
                    key={product.id}
                    scope="col"
                    className="relative min-w-52 border-l border-border/60 p-4 align-top"
                  >
                    {onRemove && (
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Bỏ ${product.name} khỏi bảng so sánh`}
                        title="Bỏ khỏi so sánh"
                        className="absolute right-2.5 top-2.5 z-10 flex size-7 items-center justify-center rounded-lg border border-border/60 bg-background/80 text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <X aria-hidden="true" className="size-3.5" />
                      </button>
                    )}

                    <Link
                      to={`/products/${product.id}`}
                      className="group block space-y-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <CompareImage src={product.imageUrl} name={product.name} />
                      <span className="line-clamp-2 block text-sm font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
                        {product.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary/90 group-hover:text-primary">
                        Xem chi tiết
                        <ArrowRight
                          aria-hidden="true"
                          className="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr className="border-b border-border/60 transition-colors hover:bg-accent/25">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-card/95 p-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur-sm"
                >
                  Giá bán
                </th>
                {products.map((product) => {
                  const isBestPrice =
                    hasDifferentPrices && product.basePrice === minPrice;
                  return (
                    <td
                      key={product.id}
                      className="border-l border-border/60 p-4 align-middle"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold tabular-nums text-primary">
                          {formatVND(product.basePrice)}
                        </span>
                        {isBestPrice && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                            <Sparkles aria-hidden="true" className="size-3" />
                            Giá tốt nhất
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {showBrandRow && (
                <tr
                  className={`border-b border-border/60 transition-colors ${
                    hasDifferentBrands
                      ? "bg-primary/[0.04] hover:bg-primary/[0.08]"
                      : "hover:bg-accent/25"
                  }`}
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-card/95 p-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      {hasDifferentBrands && (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]"
                        />
                      )}
                      Thương hiệu
                    </span>
                  </th>
                  {products.map((product) => (
                    <td
                      key={product.id}
                      className="border-l border-border/60 p-4 font-medium text-foreground"
                    >
                      {product.brandName || "—"}
                    </td>
                  ))}
                </tr>
              )}

              {showCategoryRow && (
                <tr className="border-b border-border/60 transition-colors hover:bg-accent/25">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-card/95 p-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur-sm"
                  >
                    Danh mục
                  </th>
                  {products.map((product) => (
                    <td
                      key={product.id}
                      className="border-l border-border/60 p-4 text-muted-foreground"
                    >
                      {product.categoryName || "—"}
                    </td>
                  ))}
                </tr>
              )}

              {filteredSpecKeys.map((key) => {
                const isDifferent = diffKeySet.has(key);
                return (
                  <tr
                    key={key}
                    className={`border-b border-border/60 transition-colors last:border-b-0 ${
                      isDifferent
                        ? "bg-primary/[0.04] hover:bg-primary/[0.08]"
                        : "hover:bg-accent/25"
                    }`}
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-card/95 p-4 font-medium text-muted-foreground backdrop-blur-sm"
                    >
                      <span className="inline-flex items-center gap-2">
                        {isDifferent && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]"
                          />
                        )}
                        <span className={isDifferent ? "text-foreground" : undefined}>
                          {key}
                        </span>
                      </span>
                    </th>
                    {products.map((product) => {
                      const text = normalizeValue(product.specification?.[key]);

                      return (
                        <td
                          key={product.id}
                          className={`border-l border-border/60 p-4 ${
                            isDifferent ? "font-medium text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {onlyDifferences && !hasAnyVisibleDiff && (
                <tr>
                  <td
                    colSpan={products.length + 1}
                    className="p-8 text-center text-sm text-muted-foreground"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-400" />
                      Các sản phẩm có thông số giống nhau.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Reveal>
  );
}
