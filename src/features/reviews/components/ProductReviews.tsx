import { useState } from "react";
import { Star } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { useProductReviews } from "../publicQueries";

function ReviewImage({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <p className="text-xs text-muted-foreground">Ảnh đánh giá không còn khả dụng.</p>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Mở ảnh đánh giá trong thẻ mới" className="block w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-ring">
      <img src={url} alt="Ảnh đính kèm đánh giá" loading="lazy" onError={() => setFailed(true)} className="max-h-48 max-w-full rounded-lg border border-border object-contain" />
    </a>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const [page, setPage] = useState(0);
  const query = useProductReviews(productId, page);

  return (
    <section aria-labelledby="product-reviews-title" className="surface-elevated space-y-5 rounded-2xl border border-border/80 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="product-reviews-title" className="text-lg font-semibold">Đánh giá sản phẩm</h2>
        {query.data && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
            <span className="font-medium text-foreground">{query.data.averageRating.toFixed(1)}/5</span>
            <span>({query.data.totalItems} đánh giá)</span>
          </p>
        )}
      </div>

      {query.isPending ? (
        <div className="space-y-3" role="status" aria-label="Đang tải đánh giá">
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-24 w-full" />
        </div>
      ) : query.isError ? (
        <div role="alert" className="space-y-3 text-sm">
          <p>Không tải được đánh giá sản phẩm.</p>
          <button type="button" onClick={() => void query.refetch()} className="rounded-lg border border-border px-3 py-2 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">Thử lại</button>
        </div>
      ) : (
        <>
          {query.data.totalItems === 0 ? (
            <p className="text-sm text-muted-foreground">Sản phẩm chưa có đánh giá.</p>
          ) : query.data.items.length === 0 ? (
            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">Trang này không còn đánh giá.</p>
              <button type="button" onClick={() => setPage(0)} className="rounded-lg border border-border px-3 py-2 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">Về trang đánh giá đầu tiên</button>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {query.data.items.map((review) => (
                <li key={review.id} className="space-y-3 py-5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                      <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
                      {review.rating}/5 sao
                    </span>
                    <time dateTime={review.createdAt} className="text-xs text-muted-foreground">{formatDateTime(review.createdAt)}</time>
                  </div>
                  {review.reviewText && <p className="whitespace-pre-wrap text-sm leading-6 wrap-anywhere">{review.reviewText}</p>}
                  {review.imageUrl && <ReviewImage key={review.imageUrl} url={review.imageUrl} />}
                  {review.adminReply && (
                    <div className="space-y-2 rounded-xl border border-primary/15 bg-primary/5 p-4">
                      <p className="text-sm font-medium text-primary">Phản hồi từ cửa hàng</p>
                      <p className="whitespace-pre-wrap text-sm leading-6 wrap-anywhere">{review.adminReply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Pagination currentPage={page + 1} totalPages={query.data.totalPages} isFetching={query.isFetching} onPageChange={(next) => setPage(next - 1)} ariaLabel="Phân trang đánh giá sản phẩm" />
        </>
      )}
    </section>
  );
}
