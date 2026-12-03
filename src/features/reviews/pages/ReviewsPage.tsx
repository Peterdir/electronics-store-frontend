import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import * as m from "motion/react-m";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId, type ID } from "@/shared/types/common";
import {
  PendingReviewCard,
  ReviewHistoryCard,
} from "../components/ReviewCards";
import { ReviewDialog } from "../components/ReviewDialog";
import { ReviewHistoryActions } from "../components/ReviewHistoryActions";
import { usePendingReviews, useReviewHistory } from "../queries";

export function ReviewsPage() {
  const userId = useSession((state) => state.user?.id);
  const [search, setSearch] = useSearchParams();
  const tab = search.get("tab") === "history" ? "history" : "pending";
  const pending = usePendingReviews(tab === "pending");
  const history = useReviewHistory(tab === "history");
  const active = tab === "pending" ? pending : history;

  const rawItemId = search.get("orderItemId") ?? undefined;
  const selectedItemId = isPositiveLongId(rawItemId) ? rawItemId : undefined;
  const pendingVerified = pending.isSuccess && pending.fetchStatus === "idle";
  const selectedItem =
    tab === "pending"
      ? pending.data?.find((item) => item.orderItemId === selectedItemId)
      : undefined;
  const selectedItemMissing =
    rawItemId !== undefined &&
    pendingVerified &&
    !pending.data.some((item) => item.orderItemId === selectedItemId);

  function openReview(orderItemId: ID) {
    setSearch({ tab: "pending", orderItemId });
  }

  function closeReview() {
    setSearch({ tab: "pending" }, { replace: true });
  }

  return (
    <PageTransition>
      <section className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300 shadow-[0_0_24px_-8px_rgb(251_191_36_/_0.45)]"
            >
              <Star className="size-5" />
            </span>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Đánh giá của tôi
              </h1>
              <p className="text-sm text-muted-foreground">
                Chia sẻ trải nghiệm sản phẩm đã mua và quản lý nhận xét của
                bạn.
              </p>
            </div>
          </div>

          {active.data && active.isFetching && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-3.5 motion-safe:animate-spin"
              />
              <span>Đang cập nhật…</span>
            </p>
          )}
        </div>

        <nav
          aria-label="Nhóm đánh giá"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-border/70 bg-card/60 p-1.5"
        >
          {(["pending", "history"] as const).map((value) => {
            const isActive = tab === value;
            return (
              <Link
                key={value}
                to={`?tab=${value}`}
                aria-current={isActive ? "page" : undefined}
                className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {isActive && (
                  <m.span
                    layoutId="reviews-tab-indicator"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-xl border border-primary/35 bg-primary/15 shadow-[inset_0_1px_0_var(--hairline-highlight)]"
                  />
                )}
                <span className="relative z-10">
                  {value === "pending" ? "Chờ đánh giá" : "Đã đánh giá"}
                </span>
              </Link>
            );
          })}
        </nav>

        {active.fetchStatus === "paused" && (
          <p
            role="status"
            className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-sm text-amber-200"
          >
            Đang chờ kết nối mạng…
          </p>
        )}

        {active.isPending && active.fetchStatus !== "paused" && (
          <div className="space-y-3">
            <p role="status" className="sr-only">
              Đang tải đánh giá…
            </p>
            {[0, 1].map((index) => (
              <div
                key={index}
                className="surface-elevated flex items-center justify-between gap-4 rounded-2xl border border-border/80 p-5"
              >
                <div className="flex items-center gap-3.5">
                  <SkeletonBlock className="size-14 rounded-xl" />
                  <div className="space-y-2">
                    <SkeletonBlock className="h-5 w-48" />
                    <SkeletonBlock className="h-4 w-32" />
                  </div>
                </div>
                <SkeletonBlock className="h-10 w-28 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {active.isError && (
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
                {active.error instanceof ApiError
                  ? active.error.message
                  : "Không tải được danh sách đánh giá."}
              </span>
            </p>
            <Button
              type="button"
              variant="outline"
              className="gap-2 rounded-xl"
              disabled={active.fetchStatus !== "idle"}
              onClick={() => {
                void active.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              <span>Thử lại</span>
            </Button>
          </div>
        )}

        {tab === "pending" && pending.data && (
          <div className="space-y-3">
            {selectedItemMissing && (
              <p
                role="status"
                className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-sm text-amber-200"
              >
                Dòng đơn hàng này không còn trong danh sách chờ đánh giá.
              </p>
            )}
            {pending.data.length === 0 && (
              <div className="surface-elevated flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 px-6 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
                  <Star aria-hidden="true" className="size-6" />
                </span>
                <p className="text-sm text-muted-foreground">
                  Bạn chưa có sản phẩm nào chờ đánh giá.
                </p>
              </div>
            )}
            {pending.data.map((item) => (
              <PendingReviewCard
                key={`${userId}-${item.orderItemId}`}
                item={item}
                onOpen={() => openReview(item.orderItemId)}
              />
            ))}
          </div>
        )}

        {selectedItem && (
          <ReviewDialog
            key={`${userId}-${selectedItem.orderItemId}`}
            open
            item={selectedItem}
            canSubmit={pendingVerified}
            onClose={closeReview}
          />
        )}

        {tab === "history" && history.data && (
          <div className="space-y-5">
            {history.data.length === 0 && (
              <div className="surface-elevated flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 px-6 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
                  <Star aria-hidden="true" className="size-6" />
                </span>
                <p className="text-sm text-muted-foreground">
                  Bạn chưa gửi đánh giá nào.
                </p>
              </div>
            )}
            {history.data.map((review) => (
              <ReviewHistoryCard
                key={`${userId}-${review.id}`}
                review={review}
              >
                <ReviewHistoryActions
                  review={review}
                  canSubmit={
                    history.isSuccess && history.fetchStatus === "idle"
                  }
                />
              </ReviewHistoryCard>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
