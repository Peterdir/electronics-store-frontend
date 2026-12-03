import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  Expand,
  MessageSquare,
  RefreshCw,
  Star,
  Store,
  User,
} from "lucide-react";
import { useState } from "react";
import { formatDateTime } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { useProductReviews } from "../publicQueries";
import type { PublicReview } from "../types";

function getReviewerInfo(review: PublicReview) {
  const candidates = [
    review.customerName,
    review.reviewerName,
    review.fullName,
    review.userName,
  ];
  const name = candidates
    .find((candidate) => typeof candidate === "string" && candidate.trim().length > 0)
    ?.trim();

  return {
    displayName: name || "Khách hàng đã mua",
    initial: name ? name[0].toUpperCase() : null,
    hasName: Boolean(name),
  };
}

function StarRow({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md";
}) {
  const iconSize = size === "md" ? "size-5" : "size-4";

  return (
    <span
      role="img"
      aria-label={`${rating} trên 5 sao`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((score) => {
        const fillPercentage = Math.min(
          100,
          Math.max(0, (rating - score + 1) * 100),
        );
        return (
          <span key={score} aria-hidden="true" className="relative inline-flex">
            <Star
              className={`${iconSize} fill-muted text-border`}
              strokeWidth={1.5}
            />
            <Star
              className={`absolute inset-0 ${iconSize} fill-amber-400 text-amber-400`}
              strokeWidth={1.5}
              style={{ clipPath: `inset(0 ${100 - fillPercentage}% 0 0)` }}
            />
          </span>
        );
      })}
    </span>
  );
}

function ReviewImage({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <p className="text-xs text-muted-foreground">
        Ảnh đánh giá không còn khả dụng.
      </p>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Mở ảnh đánh giá trong thẻ mới"
      className="group relative block w-fit overflow-hidden rounded-xl border border-border/80 bg-background/60 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <img
        src={url}
        alt="Ảnh đính kèm đánh giá"
        loading="lazy"
        onError={() => setFailed(true)}
        className="max-h-52 max-w-full object-contain transition-transform duration-200 motion-safe:group-hover:scale-[1.02]"
      />
      <span
        aria-hidden="true"
        className="absolute right-2 bottom-2 rounded-md bg-black/60 p-1.5 text-white transition-colors group-hover:bg-black/80"
      >
        <Expand className="size-3.5" />
      </span>
    </a>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const [page, setPage] = useState(0);
  const query = useProductReviews(productId, page);

  return (
    <section
      aria-labelledby="product-reviews-title"
      className="surface-elevated relative space-y-6 overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xl sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"
          >
            <MessageSquare className="size-5" />
          </span>
          <h2
            id="product-reviews-title"
            className="text-xl font-bold tracking-tight text-foreground"
          >
            Đánh giá sản phẩm
          </h2>
        </div>
      </div>

      {query.data && query.data.totalItems > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-background/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-4">
            <p className="flex items-baseline gap-1 tabular-nums">
              <span className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {query.data.averageRating.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                / 5
              </span>
            </p>
            <div className="space-y-1">
              <StarRow rating={query.data.averageRating} size="md" />
              <p className="text-xs text-muted-foreground tabular-nums">
                ({query.data.totalItems} đánh giá)
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <BadgeCheck aria-hidden="true" className="size-3.5" />
            <span>Đã xác thực từ người mua hàng</span>
          </span>
        </div>
      )}

      {query.isPending ? (
        <div
          className="space-y-4"
          role="status"
          aria-label="Đang tải đánh giá"
        >
          {[0, 1].map((index) => (
            <div
              key={index}
              className="space-y-3 rounded-2xl border border-border/75 bg-background/45 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="size-10 rounded-xl" />
                  <div className="space-y-2">
                    <SkeletonBlock className="h-4 w-36" />
                    <SkeletonBlock className="h-3.5 w-24" />
                  </div>
                </div>
                <SkeletonBlock className="h-3.5 w-28" />
              </div>
              <SkeletonBlock className="h-14 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm"
        >
          <p className="flex items-start gap-2 font-medium text-destructive">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>Không tải được đánh giá sản phẩm.</span>
          </p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/80 bg-background/60 px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            <span>Thử lại</span>
          </button>
        </div>
      ) : (
        <>
          {query.data.totalItems === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 bg-background/40 px-6 py-10 text-center">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300"
              >
                <Star className="size-5" />
              </span>
              <p className="text-sm text-muted-foreground">
                Sản phẩm chưa có đánh giá.
              </p>
            </div>
          ) : query.data.items.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-border/75 bg-background/45 p-5 text-sm">
              <p className="text-muted-foreground">
                Trang này không còn đánh giá.
              </p>
              <button
                type="button"
                onClick={() => setPage(0)}
                className="inline-flex min-h-10 items-center rounded-xl border border-border/80 bg-background/60 px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                Về trang đánh giá đầu tiên
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {query.data.items.map((review) => {
                const reviewer = getReviewerInfo(review);
                return (
                  <li
                    key={review.id}
                    className="space-y-4 rounded-2xl border border-border/75 bg-background/45 p-4 transition-colors hover:border-primary/30 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-sm font-bold text-primary"
                        >
                          {reviewer.hasName && reviewer.initial ? (
                            reviewer.initial
                          ) : (
                            <User className="size-4" />
                          )}
                        </span>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground wrap-anywhere">
                              {reviewer.displayName}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                              <BadgeCheck
                                aria-hidden="true"
                                className="size-3"
                              />
                              <span>Đã mua hàng</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <StarRow rating={review.rating} size="sm" />
                            <span className="text-xs font-medium text-muted-foreground tabular-nums">
                              {review.rating}/5
                            </span>
                          </div>
                        </div>
                      </div>

                      <time
                        dateTime={review.createdAt}
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <Calendar aria-hidden="true" className="size-3.5" />
                        <span>{formatDateTime(review.createdAt)}</span>
                      </time>
                    </div>

                    {review.reviewText && (
                      <p className="text-sm leading-7 text-foreground whitespace-pre-wrap wrap-anywhere">
                        {review.reviewText}
                      </p>
                    )}

                    {review.imageUrl && (
                      <ReviewImage
                        key={review.imageUrl}
                        url={review.imageUrl}
                      />
                    )}

                    {review.adminReply && (
                      <div className="space-y-2 rounded-xl border border-primary/25 border-l-2 border-l-primary bg-primary/8 p-4">
                        <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                          <Store aria-hidden="true" className="size-4 shrink-0" />
                          <span>Phản hồi từ cửa hàng</span>
                        </p>
                        <p className="text-sm leading-6 text-foreground whitespace-pre-wrap wrap-anywhere">
                          {review.adminReply}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <Pagination
            currentPage={page + 1}
            totalPages={query.data.totalPages}
            isFetching={query.isFetching}
            onPageChange={(next) => setPage(next - 1)}
            ariaLabel="Phân trang đánh giá sản phẩm"
          />
        </>
      )}
    </section>
  );
}
