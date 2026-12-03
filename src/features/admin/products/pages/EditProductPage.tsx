import { AlertCircle, ArrowLeft, Calendar } from "lucide-react";
import { Link, useParams } from "react-router";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId } from "@/shared/types/common";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { EditProductForm } from "../components/EditProductForm";
import { ProductImageManager } from "../components/ProductImageManager";
import { ProductLifecycleManager } from "../components/ProductLifecycleManager";
import {
  isCurrentProductSession,
  useAdminProductDetail,
  useProductSession,
} from "../queries";

export function EditProductPage() {
  const { id } = useParams();
  const productId = isPositiveLongId(id) ? id : undefined;
  const session = useProductSession();
  const query = useAdminProductDetail(productId);
  const product = query.data;
  const status = query.error instanceof ApiError ? query.error.status : undefined;
  const unavailable = status === 403 || status === 404;

  async function reload() {
    const result = await query.refetch();
    if (result.isError) throw result.error;
    if (!result.data) throw new Error("Không tải được sản phẩm.");
    return result.data;
  }

  if (!isCurrentProductSession(session)) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Phiên quản trị không hợp lệ. Vui lòng đăng nhập lại.</span>
      </p>
    );
  }
  return (
    <PageTransition>
      <section className="min-w-0 space-y-6">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Về danh sách sản phẩm</span>
        </Link>
        <AdminPageHeader title="Sửa sản phẩm" />
        {!productId ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>Mã sản phẩm không hợp lệ.</span>
          </p>
        ) : !product ? (
          query.isError ? (
            <div
              role="alert"
              className="space-y-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive"
            >
              <p className="flex items-start gap-2 font-medium">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>
                  {status === 404
                    ? "Không tìm thấy sản phẩm."
                    : status === 403
                      ? "Bạn không có quyền xem sản phẩm này."
                      : query.error.message}
                </span>
              </p>
              <p className="pl-6 text-xs">Nhấn F5 để tải lại trang.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p role="status" className="sr-only">
                {query.fetchStatus === "paused"
                  ? "Đang chờ kết nối mạng…"
                  : "Đang tải sản phẩm…"}
              </p>
              <SkeletonBlock className="h-16 w-full rounded-2xl" />
              <SkeletonBlock className="h-80 w-full rounded-2xl" />
            </div>
          )
        ) : (
          <div className="space-y-6" aria-busy={query.isFetching}>
            {query.isError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>
                  Không cập nhật được dữ liệu: {query.error.message} Dữ liệu xem
                  có thể chưa mới nhất. Nhấn F5 để tải lại trang; thay đổi chưa
                  lưu sẽ bị xóa.
                </span>
              </p>
            )}
            <ProductLifecycleManager
              key={`lifecycle:${session.userId}:${session.role}:${productId}`}
              product={product}
              session={session}
              unavailable={unavailable}
              reload={reload}
            >
              {({ statusControl, variants }) => (
                <>
                  <div className="surface-elevated relative flex flex-wrap items-center gap-3 overflow-hidden rounded-2xl border border-border/80 p-4 shadow-md">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
                    />
                    <span className="inline-flex min-h-9 items-center rounded-xl border border-border/70 bg-background/60 px-3 font-mono text-sm font-semibold text-foreground wrap-anywhere">
                      Sản phẩm #{product.id}
                    </span>
                    <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
                      {statusControl}
                    </div>
                    <span className="inline-flex min-h-9 items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                      <Calendar aria-hidden="true" className="size-3.5" />
                      <span>Cập nhật: {formatDateTime(product.updatedAt)}</span>
                    </span>
                  </div>
                  <EditProductForm
                    key={`${session.userId}:${session.role}:${productId}`}
                    product={product}
                    session={session}
                    unavailable={unavailable}
                    reload={reload}
                  />
                  {variants}
                </>
              )}
            </ProductLifecycleManager>
            <ProductImageManager
              key={`images:${session.userId}:${session.role}:${productId}`}
              product={product}
              session={session}
              unavailable={unavailable}
              reload={reload}
            />
          </div>
        )}
      </section>
    </PageTransition>
  );
}
