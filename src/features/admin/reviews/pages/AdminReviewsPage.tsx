import {
  AlertCircle,
  CheckCircle2,
  CircleCheck,
  EyeOff,
  Filter,
  LoaderCircle,
  RotateCcw,
  Star,
} from "lucide-react";
import { useEffect, useState, type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { CompactStatusBadge } from "@/shared/components/CompactStatusBadge";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { FilterBar } from "../../components/FilterBar";
import { ReviewReplyForm } from "../components/ReviewReplyForm";
import { ReviewVisibilityAction } from "../components/ReviewVisibilityAction";
import { parseReviewFilters, REVIEW_PAGE_SIZES, REVIEW_RATINGS, serializeReviewFilters } from "../filters";
import { useAdminReviews, useReviewsSession, type ReviewsSession } from "../queries";
import type { AdminReview, ReviewFilters } from "../types";

const fieldClassName = "form-control";

export function AdminReviewsPage() {
  const snapshot = useReviewsSession();
  if (!snapshot) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p className="font-medium">Vui lòng đăng nhập lại.</p>
      </div>
    );
  }

  return (
    <AdminReviewsContent
      key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`}
      snapshot={snapshot}
    />
  );
}

function AdminReviewsContent({ snapshot }: { snapshot: ReviewsSession }) {
  const [search, setSearch] = useSearchParams();
  const filters = parseReviewFilters(search);
  const canonicalSearch = serializeReviewFilters(filters).toString();
  const query = useAdminReviews(filters, snapshot);
  const [notice, setNotice] = useState("");
  const [blockedIds, setBlockedIds] = useState<Set<string>>(() => new Set());
  const [missingIds, setMissingIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (search.toString() !== canonicalSearch) setSearch(canonicalSearch, { replace: true });
  }, [search, canonicalSearch, setSearch]);

  useEffect(() => {
    if (query.data && !query.isFetching && !query.isError && filters.page > Math.max(1, query.data.totalPages)) {
      setSearch(serializeReviewFilters({
        productName: filters.productName,
        rating: filters.rating,
        size: filters.size,
        page: Math.max(1, query.data.totalPages),
      }), { replace: true });
    }
  }, [query.data, query.isFetching, query.isError, filters.page, filters.rating, filters.productName, filters.size, setSearch]);

  function changeFilters(patch: Partial<ReviewFilters>) {
    setSearch(serializeReviewFilters({ ...filters, ...patch }));
  }

  const columns: DataTableColumn<AdminReview, never>[] = [
    {
      id: "product",
      header: "Sản phẩm / khách hàng",
      align: "left",
      cell: (review) => (
        <div className="max-w-64 wrap-anywhere">
          <p className="font-semibold text-foreground">
            {review.productName ?? "Không còn thông tin sản phẩm"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {review.customerName ?? "Khách hàng"} ·{" "}
            <span className="font-mono">#{review.id}</span>
          </p>
        </div>
      ),
    },
    {
      id: "rating",
      header: "Số sao",
      cell: (review) => (
        <span
          className="inline-flex items-center gap-1 whitespace-nowrap font-semibold tabular-nums"
          aria-label={`${review.rating} trên 5 sao`}
        >
          <Star aria-hidden="true" className="size-3.5 fill-amber-400 text-amber-400" />
          <span>{review.rating}/5</span>
        </span>
      ),
    },
    {
      id: "content",
      header: "Đánh giá / trả lời",
      align: "left",
      cell: (review) => (
        <div className="max-w-sm space-y-3 text-sm whitespace-pre-wrap wrap-anywhere">
          <p className="text-foreground/90">
            {review.reviewText || "Không có nội dung chữ."}
          </p>
          {review.adminReply && (
            <div className="rounded-xl border border-primary/25 border-l-2 border-l-primary bg-primary/8 p-3 text-xs">
              <p className="font-semibold text-primary">Cửa hàng trả lời</p>
              <p className="mt-1 text-foreground">{review.adminReply}</p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "hidden",
      header: "Hiển thị",
      cell: (review) => (
        <CompactStatusBadge
          caption="Hiển thị đánh giá"
          label={review.hidden ? "Đang ẩn" : "Đang hiện"}
          tone={review.hidden ? "pending" : "success"}
          icon={review.hidden ? EyeOff : CircleCheck}
        />
      ),
    },
    {
      id: "createdAt",
      header: "Ngày tạo",
      cell: (review) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
          {formatDateTime(review.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: (review) => {
        const props = {
          review,
          snapshot,
          blocked: blockedIds.has(review.id),
          onBlocked: () => setBlockedIds((current) => new Set([...current, review.id])),
          onMissing: () => setMissingIds((current) => new Set([...current, review.id])),
          onNotice: setNotice,
        };

        return (
          <div className="flex flex-wrap justify-center gap-2">
            <ReviewReplyForm {...props} />
            <ReviewVisibilityAction {...props} />
            {props.blocked && (
              <p className="w-full max-w-48 text-xs text-destructive">Đã khóa gửi. Hãy đối chiếu kết quả máy chủ.</p>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <PageTransition>
      <section className="min-w-0 space-y-6">
        <AdminPageHeader
          title="Quản lý đánh giá"
          description="Xem đánh giá theo sản phẩm và số sao, trả lời khách hàng hoặc điều chỉnh trạng thái hiển thị."
        />
        <ReviewFiltersForm
          key={canonicalSearch}
          filters={filters}
          onApply={(productName, rating) => changeFilters({ productName, rating, page: 1 })}
          onSizeChange={(size) => changeFilters({ size, page: 1 })}
        />
        <div aria-busy={query.isFetching} className="space-y-4">
          {notice && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-200"
            >
              <CheckCircle2 aria-hidden="true" className="mt-1 size-4 shrink-0" />
              <p>{notice}</p>
            </div>
          )}
          {query.isPending && (
            <div className="space-y-3">
              <p role="status" className="sr-only">Đang tải đánh giá…</p>
              {Array.from({ length: 4 }, (_, index) => (
                <SkeletonBlock key={index} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          )}
          {query.isError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <p>
                {query.error.message} {query.data ? "Đang hiển thị dữ liệu cũ. " : ""}Nhấn F5 để tải lại trang.
              </p>
            </div>
          )}
          {query.data && (
            <>
              <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                {query.isFetching && (
                  <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin text-primary" />
                )}
                <span>
                  {query.data.totalItems} đánh giá{query.isFetching ? " · Đang cập nhật…" : ""}
                </span>
              </p>
              <DataTable
                caption="Danh sách đánh giá sản phẩm"
                rows={query.data.items.filter((review) => !missingIds.has(review.id))}
                columns={columns}
                rowKey={(review) => review.id}
                emptyMessage="Không có đánh giá phù hợp."
              />
              <Pagination
                currentPage={filters.page}
                totalPages={query.data.totalPages}
                isFetching={query.isFetching}
                onPageChange={(page) => changeFilters({ page })}
                ariaLabel="Phân trang đánh giá"
              />
            </>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

function ReviewFiltersForm({
  filters, onApply, onSizeChange,
}: {
  filters: ReviewFilters;
  onApply: (productName: string, rating: number | null) => void;
  onSizeChange: (size: number) => void;
}) {
  const [productName, setProductName] = useState(filters.productName);
  const [rating, setRating] = useState(filters.rating === null ? "" : String(filters.rating));

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(productName.trim(), REVIEW_RATINGS.find((value) => String(value) === rating) ?? null);
  }

  return (
    <form
      onSubmit={submit}
      className="min-w-0"
    >
      <FilterBar>
        <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
          Tên sản phẩm
          <input
            type="search"
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
            placeholder="Nhập tên sản phẩm…"
            className={`${fieldClassName} w-full`}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-foreground">
          Số sao
          <select
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            className={fieldClassName}
          >
            <option value="">Tất cả</option>
            {REVIEW_RATINGS.map((value) => (
              <option key={value} value={value}>{value} sao</option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium text-foreground">
          Số dòng
          <select
            value={filters.size}
            onChange={(event) => onSizeChange(Number(event.target.value))}
            className={fieldClassName}
          >
            {REVIEW_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size} / trang</option>
            ))}
          </select>
        </label>
        <Button type="submit" className="btn-sheen h-11 min-h-11 gap-1.5 rounded-xl px-4">
          <Filter aria-hidden="true" className="size-3.5" />
          <span>Lọc đánh giá</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11 min-h-11 gap-1.5 rounded-xl px-4"
          onClick={() => {
            setProductName("");
            setRating("");
            onApply("", null);
          }}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>Xóa bộ lọc</span>
        </Button>
      </FilterBar>
    </form>
  );
}
