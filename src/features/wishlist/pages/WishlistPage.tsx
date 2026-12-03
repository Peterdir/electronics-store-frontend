import {
  AlertCircle,
  Heart,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Link } from "react-router";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { ProductCardSkeleton } from "@/shared/motion/SkeletonShimmer";
import { WishlistCard } from "../components/WishlistCard";
import { useWishlistState } from "../queries";

export function WishlistPage() {
  const { query, productIds, busy } = useWishlistState();
  const items = (query.data ?? []).filter((item) =>
    productIds.has(item.productId),
  );

  return (
    <PageTransition>
      <section className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-400/10 text-rose-300 shadow-[0_0_24px_-8px_rgb(251_113_133_/_0.45)]"
            >
              <Heart className="size-5" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  Sản phẩm yêu thích
                </h1>
                {items.length > 0 && (
                  <span className="rounded-full border border-border/80 bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                    {items.length} sản phẩm
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Lưu sản phẩm bạn quan tâm và chọn phiên bản khi muốn mua.
              </p>
            </div>
          </div>

          {query.isFetching && query.data !== undefined && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-3.5 motion-safe:animate-spin"
              />
              <span>Đang làm mới danh sách…</span>
            </p>
          )}
        </div>

        {query.fetchStatus === "paused" && (
          <p
            role="status"
            className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-sm text-amber-200"
          >
            Đang chờ kết nối mạng…
          </p>
        )}

        {query.isPending && query.fetchStatus !== "paused" && (
          <div className="space-y-4">
            <p role="status" className="sr-only">
              Đang tải danh sách yêu thích…
            </p>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
        )}

        {query.isError && (
          <div className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5">
            <p
              role="alert"
              className="flex items-start gap-2 text-sm font-medium text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                {query.error instanceof ApiError && query.error.status === 403
                  ? "Bạn không có quyền xem danh sách yêu thích."
                  : "Chưa tải được danh sách yêu thích mới nhất. Hãy tải lại trước khi tiếp tục thay đổi."}
              </span>
            </p>
            <button
              type="button"
              disabled={query.fetchStatus !== "idle" || busy}
              onClick={() => void query.refetch()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/80 bg-background/60 px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
            >
              {query.isFetching ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin"
                  />
                  <span>Đang tải…</span>
                </>
              ) : (
                <>
                  <RefreshCw aria-hidden="true" className="size-4" />
                  <span>Thử lại</span>
                </>
              )}
            </button>
          </div>
        )}

        {query.isSuccess && items.length === 0 && (
          <div className="surface-elevated flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border/80 p-10 text-center">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300"
            >
              <Heart className="size-6" />
            </span>
            <p role="status" className="text-sm text-muted-foreground">
              {busy
                ? "Đang cập nhật danh sách…"
                : "Bạn chưa có sản phẩm yêu thích."}
            </p>
            {!busy && (
              <Link
                to="/products"
                className="btn-sheen inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ShoppingBag aria-hidden="true" className="size-4" />
                <span>Khám phá sản phẩm</span>
              </Link>
            )}
          </div>
        )}

        {items.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <WishlistCard key={item.productId} item={item} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
