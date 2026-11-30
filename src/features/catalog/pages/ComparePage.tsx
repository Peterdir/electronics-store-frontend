import { ArrowLeft, ArrowRightLeft, AlertTriangle, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import type { ID } from "@/shared/types/common";
import { useCompare } from "../compare.store";
import { CompareTable } from "../components/CompareTable";
import { useGetProductCompare } from "../queries";

const MAX_LONG_ID = 9_223_372_036_854_775_807n;

function isValidId(value: string): boolean {
  return /^[1-9]\d*$/.test(value) && BigInt(value) <= MAX_LONG_ID;
}

function parseIds(raw: string | null) {
  const requested = [
    ...new Set(
      (raw ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ];

  const valid = requested.filter(isValidId);
  const ids = valid.slice(0, 4) as ID[];
  const ignored = requested.filter(
    (value) => !isValidId(value) || !ids.includes(value),
  );

  return { ids, ignored };
}

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const storedIds = useCompare((state) => state.compareIds);
  const removeFromStore = useCompare((state) => state.remove);
  const hasCheckedInitialUrlRef = useRef(false);

  useEffect(() => {
    if (hasCheckedInitialUrlRef.current) return;
    hasCheckedInitialUrlRef.current = true;
    if (searchParams.has("ids") || storedIds.length === 0) return;

    setSearchParams(
      (current) => {
        if (current.has("ids")) return current;
        const next = new URLSearchParams(current);
        next.set("ids", storedIds.join(","));
        return next;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams, storedIds]);

  const { ids, ignored } = parseIds(searchParams.get("ids"));
  const compareQuery = useGetProductCompare(ids);

  function changeIds(nextIds: ID[]) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);

      if (nextIds.length > 0) {
        next.set("ids", nextIds.join(","));
      } else {
        next.delete("ids");
      }

      return next;
    });
  }

  function removeProduct(id: ID) {
    removeFromStore(id);
    changeIds(ids.filter((item) => item !== id));
  }

  const response = compareQuery.data ?? [];
  const byId = new Map(response.map((product) => [product.id, product]));
  const products = ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
  const missingIds = compareQuery.isSuccess
    ? ids.filter((id) => !byId.has(id))
    : [];
  const hasDifferentCategories =
    new Set(products.map((product) => product.categoryName)).size > 1;
  const activeCategory =
    !hasDifferentCategories && products[0]?.categoryName
      ? products[0].categoryName
      : undefined;

  return (
    <PageTransition>
      <section className="space-y-5">
        <div className="space-y-2.5">
          <Link
            to="/products"
            className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Chọn thêm sản phẩm
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <ArrowRightLeft aria-hidden="true" className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              So sánh sản phẩm
            </h1>
            <span className="rounded-md bg-primary/12 px-2 py-0.5 text-xs font-semibold tabular-nums text-primary">
              {ids.length}/4
            </span>
            {activeCategory && (
              <span className="rounded-lg border border-border/80 bg-card/80 px-2.5 py-0.5 text-xs font-medium text-foreground">
                {activeCategory}
              </span>
            )}
          </div>
        </div>

        {ignored.length > 0 && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-200"
          >
            <p>
              Đã bỏ qua ID không hợp lệ hoặc vượt giới hạn 4 sản phẩm:{" "}
              {ignored.join(", ")}.
            </p>
            <button
              type="button"
              onClick={() => changeIds(ids)}
              className="rounded-lg border border-amber-400/40 bg-background/60 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Làm sạch URL
            </button>
          </div>
        )}

        {ids.length > 0 && (
          <div
            aria-label="Sản phẩm đang so sánh"
            className="flex flex-wrap items-center gap-2"
          >
            <AnimatePresence mode="popLayout">
              {ids.map((id) => {
                const label = byId.get(id)?.name ?? `Sản phẩm #${id}`;
                return (
                  <m.button
                    key={id}
                    layout
                    type="button"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    onClick={() => removeProduct(id)}
                    className="group inline-flex max-w-xs items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-destructive/45 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label={`Bỏ sản phẩm ${id} khỏi trang so sánh`}
                  >
                    <span className="truncate">{label}</span>
                    <X
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-destructive"
                    />
                  </m.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {ids.length < 2 ? (
          <div className="surface-elevated flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/80 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
              <ArrowRightLeft aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-base font-semibold text-foreground">
                Chọn ít nhất 2 sản phẩm để so sánh.
              </p>
              <p className="text-xs text-muted-foreground">
                Hãy chọn tối đa 4 sản phẩm cùng danh mục để đối chiếu thông số kỹ
                thuật chi tiết.
              </p>
            </div>
            <Link
              to="/products"
              className="btn-sheen mt-1 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35)] transition-all duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : compareQuery.isPending ? (
          <div className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-5">
            <span role="status" className="sr-only">
              Đang tải bảng so sánh…
            </span>
            <div className="grid grid-cols-3 gap-4">
              <SkeletonBlock className="h-36 rounded-xl" />
              <SkeletonBlock className="h-36 rounded-xl" />
              <SkeletonBlock className="h-36 rounded-xl" />
            </div>
            <div className="space-y-2.5">
              <SkeletonBlock className="h-10 w-full rounded-lg" />
              <SkeletonBlock className="h-10 w-full rounded-lg" />
              <SkeletonBlock className="h-10 w-full rounded-lg" />
              <SkeletonBlock className="h-10 w-full rounded-lg" />
            </div>
          </div>
        ) : compareQuery.isError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm"
          >
            <p>
              {compareQuery.error instanceof ApiError &&
              compareQuery.error.status === 404
                ? "Có sản phẩm không còn tồn tại. Hãy bỏ từng ID ở trên rồi thử lại."
                : "Không tải được bảng so sánh."}
            </p>
            <button
              type="button"
              onClick={() => void compareQuery.refetch()}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
              Thử lại
            </button>
          </div>
        ) : hasDifferentCategories ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 text-sm text-amber-200"
          >
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              Chỉ có thể so sánh các sản phẩm cùng danh mục. Vui lòng bỏ sản
              phẩm khác danh mục.
            </p>
          </div>
        ) : (
          <>
            {missingIds.length > 0 && (
              <p
                role="status"
                className="rounded-xl border border-border/80 bg-card/60 px-4 py-3 text-xs text-muted-foreground"
              >
                Không tìm thấy sản phẩm: {missingIds.join(", ")}. Bạn có thể bỏ
                các ID đó ở trên.
              </p>
            )}

            {products.length > 0 ? (
              <CompareTable
                products={products}
                onRemove={removeProduct}
              />
            ) : (
              <p className="rounded-2xl border border-border/80 bg-card/60 px-4 py-6 text-center text-sm text-muted-foreground">
                Không có sản phẩm nào để hiển thị.
              </p>
            )}
          </>
        )}
      </section>
    </PageTransition>
  );
}
