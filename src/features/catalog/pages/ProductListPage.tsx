import { useEffect, useState } from "react";
import {
  Grid2X2,
  LoaderCircle,
  PackageSearch,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatVND } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { ProductCardSkeleton } from "@/shared/motion/SkeletonShimmer";
import type { ID } from "@/shared/types/common";
import { ActiveStatus, ProductSort } from "@/shared/types/enums";
import { useCompare } from "../compare.store";
import {
  ProductFilters,
  type ProductFilterValues,
} from "../components/ProductFilters";
import { ProductGrid } from "../components/ProductGrid";
import { useGetBrands, useGetCategories, useGetProducts } from "../queries";

const MAX_LONG_ID = 9_223_372_036_854_775_807n;

const SORT_LABELS: Record<ProductSort, string> = {
  [ProductSort.NEWEST]: "Mới nhất",
  [ProductSort.PRICE_ASC]: "Giá tăng dần",
  [ProductSort.PRICE_DESC]: "Giá giảm dần",
  [ProductSort.RATING_DESC]: "Đánh giá cao",
  [ProductSort.NAME_ASC]: "Tên A–Z",
};

function parseId(value: string | null): ID | undefined {
  if (value === null || !/^\d+$/.test(value)) return undefined;

  const id = BigInt(value);
  if (id <= 0n || id > MAX_LONG_ID) return undefined;

  return value as ID;
}

function parseUrlPrice(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;

  const price = Number(value);
  return Number.isSafeInteger(price) && price >= 0 ? price : undefined;
}

function parseSort(value: string | null): ProductSort {
  const allowedSorts = Object.values(ProductSort) as ProductSort[];

  return value && allowedSorts.includes(value as ProductSort)
    ? (value as ProductSort)
    : ProductSort.NEWEST;
}

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoriesQuery = useGetCategories();
  const categories =
    categoriesQuery.data?.filter(
      (category) => category.status === ActiveStatus.ACTIVE,
    ) ?? [];

  const keyword = (searchParams.get("q") ?? "").trim();
  const requestedCategoryId = parseId(searchParams.get("categoryId"));
  const categoryId =
    categories.find((category) => category.id === requestedCategoryId)?.id ??
    categories[0]?.id;
  const hasSelectedCategory =
    categoryId !== undefined && requestedCategoryId === categoryId;
  const categoryName = categories.find(
    (category) => category.id === categoryId,
  )?.name;
  const setCompareCategory = useCompare((state) => state.setCategory);

  useEffect(() => {
    if (categoriesQuery.isSuccess && hasSelectedCategory && categoryName) {
      setCompareCategory(categoryName);
    }
  }, [
    categoriesQuery.isSuccess,
    hasSelectedCategory,
    categoryName,
    setCompareCategory,
  ]);

  const brandId = parseId(searchParams.get("brandId"));
  const brandsQuery = useGetBrands(categoryId);
  const minPrice = hasSelectedCategory
    ? parseUrlPrice(searchParams.get("minPrice"))
    : undefined;
  const maxPrice = hasSelectedCategory
    ? parseUrlPrice(searchParams.get("maxPrice"))
    : undefined;
  const sort = parseSort(searchParams.get("sort"));

  const rawPage = searchParams.get("page");
  const parsedPage = rawPage === null ? 1 : Number(rawPage);
  const currentPage =
    Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const productsQuery = useGetProducts(
    {
      keyword: keyword || undefined,
      categoryId,
      brandId,
      minPrice,
      maxPrice,
      sort,
      page: currentPage - 1,
      size: 12,
    },
    categoriesQuery.isSuccess && hasSelectedCategory,
  );

  useEffect(() => {
    if (!categoriesQuery.isSuccess || !categoryId || hasSelectedCategory)
      return;

    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        nextParams.set("categoryId", categoryId);
        nextParams.delete("minPrice");
        nextParams.delete("maxPrice");
        nextParams.set("page", "1");
        return nextParams;
      },
      { replace: true },
    );
  }, [
    categoriesQuery.isSuccess,
    categoryId,
    hasSelectedCategory,
    setSearchParams,
  ]);

  useEffect(() => {
    if (!brandId || !brandsQuery.isSuccess) return;
    if (brandsQuery.data.some((brand) => brand.id === brandId)) return;

    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        nextParams.delete("brandId");
        nextParams.set("page", "1");
        return nextParams;
      },
      { replace: true },
    );
  }, [brandId, brandsQuery.data, brandsQuery.isSuccess, setSearchParams]);

  useEffect(() => {
    const totalPages = productsQuery.data?.totalPages;

    if (
      !hasSelectedCategory ||
      productsQuery.isError ||
      productsQuery.isPlaceholderData ||
      totalPages === undefined
    ) {
      return;
    }

    const lastPage = Math.max(totalPages, 1);
    const validPage = Math.min(currentPage, lastPage);

    if (rawPage === String(validPage)) return;

    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        nextParams.set("page", String(validPage));
        return nextParams;
      },
      { replace: true },
    );
  }, [
    currentPage,
    hasSelectedCategory,
    productsQuery.data?.totalPages,
    productsQuery.isError,
    productsQuery.isPlaceholderData,
    rawPage,
    setSearchParams,
  ]);

  function goToPage(nextPage: number) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.set("page", String(nextPage));
      return nextParams;
    });
  }

  function applyFilters(
    filters: ProductFilterValues,
    options?: { replace?: boolean },
  ) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);

        nextParams.set("categoryId", filters.categoryId);

        if (filters.brandId) {
          nextParams.set("brandId", filters.brandId);
        } else {
          nextParams.delete("brandId");
        }

        if (filters.minPrice !== undefined) {
          nextParams.set("minPrice", String(filters.minPrice));
        } else {
          nextParams.delete("minPrice");
        }

        if (filters.maxPrice !== undefined) {
          nextParams.set("maxPrice", String(filters.maxPrice));
        } else {
          nextParams.delete("maxPrice");
        }

        if (filters.sort === ProductSort.NEWEST) {
          nextParams.delete("sort");
        } else {
          nextParams.set("sort", filters.sort);
        }

        nextParams.set("page", "1");
        return nextParams;
      },
      { replace: options?.replace ?? false },
    );
  }

  function clearKeyword() {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.delete("q");
      nextParams.set("page", "1");
      return nextParams;
    });
  }

  function clearAllActiveFilters() {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.delete("q");
      nextParams.delete("brandId");
      nextParams.delete("minPrice");
      nextParams.delete("maxPrice");
      nextParams.delete("sort");
      nextParams.set("page", "1");
      return nextParams;
    });
  }

  const activeBrandName = brandId
    ? brandsQuery.data?.find((brand) => brand.id === brandId)?.name ??
      `Thương hiệu #${brandId}`
    : undefined;

  const activeChips: { key: string; label: string; onClear: () => void }[] = [];

  if (keyword) {
    activeChips.push({
      key: `q:${keyword}`,
      label: `Từ khóa: "${keyword}"`,
      onClear: clearKeyword,
    });
  }

  if (brandId && activeBrandName) {
    activeChips.push({
      key: `brand:${brandId}`,
      label: activeBrandName,
      onClear: () => {
        if (!categoryId) return;
        applyFilters({
          categoryId,
          minPrice,
          maxPrice,
          sort,
        });
      },
    });
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceLabel =
      minPrice !== undefined && maxPrice !== undefined
        ? `${formatVND(minPrice)} – ${formatVND(maxPrice)}`
        : minPrice !== undefined
          ? `Từ ${formatVND(minPrice)}`
          : `Đến ${formatVND(maxPrice ?? 0)}`;

    activeChips.push({
      key: `price:${minPrice ?? ""}-${maxPrice ?? ""}`,
      label: priceLabel,
      onClear: () => {
        if (!categoryId) return;
        applyFilters({
          categoryId,
          brandId,
          sort,
        });
      },
    });
  }

  if (sort !== ProductSort.NEWEST) {
    activeChips.push({
      key: `sort:${sort}`,
      label: `Sắp xếp: ${SORT_LABELS[sort]}`,
      onClear: () => {
        if (!categoryId) return;
        applyFilters({
          categoryId,
          brandId,
          minPrice,
          maxPrice,
          sort: ProductSort.NEWEST,
        });
      },
    });
  }

  const totalItems = productsQuery.data?.totalItems;

  return (
    <PageTransition>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <Grid2X2 aria-hidden="true" className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Sản phẩm
            </h1>
            {categoryName && (
              <span className="rounded-lg border border-border/80 bg-card/80 px-2.5 py-0.5 text-xs font-medium text-foreground">
                {categoryName}
              </span>
            )}
            {totalItems !== undefined && (
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                {totalItems} sản phẩm
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((open) => !open)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-border/80 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-3.5 text-primary" />
            <span>Bộ lọc</span>
            {activeChips.length > 0 && (
              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary">
                {activeChips.length}
              </span>
            )}
          </button>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            } self-start lg:sticky lg:top-20`}
          >
            {categoriesQuery.isPending ? (
              <p role="status" className="text-sm text-muted-foreground">
                Đang tải danh mục…
              </p>
            ) : categoriesQuery.isError ? (
              <div
                role="alert"
                className="space-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
              >
                <p>Không tải được danh mục.</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void categoriesQuery.refetch()}
                >
                  Thử lại
                </Button>
              </div>
            ) : categoryId ? (
              <ProductFilters
                key={categoryId}
                values={{ categoryId, brandId, minPrice, maxPrice, sort }}
                categories={categories}
                onChange={applyFilters}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Chưa có danh mục đang hoạt động.
              </p>
            )}
          </aside>

          <div className="min-w-0 space-y-4">
            <AnimatePresence initial={false}>
              {activeChips.length > 0 && (
                <m.div
                  key="active-filter-chips"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <AnimatePresence mode="popLayout">
                    {activeChips.map((chip) => (
                      <m.button
                        key={chip.key}
                        layout
                        type="button"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                        onClick={chip.onClear}
                        className="group inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span>{chip.label}</span>
                        <X
                          aria-hidden="true"
                          className="size-3 transition-transform duration-150 group-hover:scale-110"
                        />
                      </m.button>
                    ))}
                  </AnimatePresence>

                  {activeChips.length > 1 && (
                    <button
                      type="button"
                      onClick={clearAllActiveFilters}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <RotateCcw aria-hidden="true" className="size-3" />
                      Xóa tất cả
                    </button>
                  )}
                </m.div>
              )}
            </AnimatePresence>

            {categoriesQuery.isError ? (
              <p className="rounded-2xl border border-border/80 bg-card/60 px-4 py-6 text-sm text-muted-foreground">
                Vui lòng tải lại danh mục để xem sản phẩm.
              </p>
            ) : categoriesQuery.isSuccess && !categoryId ? (
              <p className="rounded-2xl border border-border/80 bg-card/60 px-4 py-6 text-sm text-muted-foreground">
                Chưa có sản phẩm để hiển thị.
              </p>
            ) : !hasSelectedCategory || productsQuery.isPending ? (
              <>
                <span role="status" className="sr-only">
                  Đang tải sản phẩm…
                </span>
                <div className="grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                  {Array.from({ length: 8 }, (_, index) => (
                    <ProductCardSkeleton key={index} />
                  ))}
                </div>
              </>
            ) : productsQuery.isError ? (
              <div
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-4 text-sm"
              >
                <p>Không tải được sản phẩm</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void productsQuery.refetch()}
                >
                  Thử lại
                </Button>
              </div>
            ) : (
              <>
                {productsQuery.isFetching && (
                  <div
                    role="status"
                    className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-card/80 px-3 py-1.5 text-xs text-muted-foreground"
                  >
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-3.5 text-primary motion-safe:animate-spin"
                    />
                    <span>Đang tải trang sản phẩm…</span>
                  </div>
                )}

                {productsQuery.data.items.length === 0 ? (
                  <div className="surface-elevated flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/80 px-6 py-12 text-center">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-border/80 bg-muted/60 text-muted-foreground">
                      <PackageSearch aria-hidden="true" className="size-6" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-foreground">
                        Chưa có sản phẩm phù hợp
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Thử điều chỉnh khoảng giá, thương hiệu hoặc xóa bớt bộ lọc.
                      </p>
                    </div>
                    {activeChips.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={clearAllActiveFilters}
                        className="mt-1 gap-1.5"
                      >
                        <RotateCcw aria-hidden="true" className="size-3.5" />
                        Xóa bộ lọc
                      </Button>
                    )}
                  </div>
                ) : (
                  <div
                    className={
                      productsQuery.isFetching
                        ? "opacity-60 transition-opacity duration-200"
                        : "transition-opacity duration-200"
                    }
                  >
                    <ProductGrid
                      products={productsQuery.data.items}
                      inView={false}
                    />
                  </div>
                )}

                <Pagination
                  ariaLabel="Phân trang sản phẩm"
                  currentPage={currentPage}
                  totalPages={productsQuery.data.totalPages}
                  isFetching={productsQuery.isFetching}
                  onPageChange={goToPage}
                />
              </>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
