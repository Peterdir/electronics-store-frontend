import {
  AlertCircle,
  CircleCheck,
  ImageOff,
  LoaderCircle,
  Pause,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/shared/api/errors";
import { RequireRole } from "@/shared/auth/guards";
import { PERMISSIONS } from "@/shared/auth/permissions";
import { CompactStatusBadge } from "@/shared/components/CompactStatusBadge";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { FilterBar } from "../../components/FilterBar";
import { CategoryFormDialog } from "../components/CategoryFormDialog";
import { DeleteCategoryDialog } from "../components/DeleteCategoryDialog";
import {
  CATEGORY_PAGE_SIZES,
  parseCategoryFilters,
  selectCategoryPage,
  serializeCategoryFilters,
  type CategoryFilters,
} from "../filters";
import {
  isCurrentCategorySession,
  useAdminCategories,
  useCategorySession,
  useCategoryWritesPending,
  type CategorySession,
} from "../queries";
import type { AdminCategoryResponse } from "../types";

type OpenDialog = (
  | { kind: "form"; category?: AdminCategoryResponse }
  | { kind: "delete"; category: AdminCategoryResponse }
) & { session: CategorySession };

const fieldClassName = "form-control";

function CategoriesContent({ session }: { session: CategorySession }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const query = useAdminCategories();
  const writing = useCategoryWritesPending();
  const filters = parseCategoryFilters(searchParams);
  const selected = selectCategoryPage(query.data ?? [], filters);
  const normalizedSearch = serializeCategoryFilters({
    ...filters,
    page: query.isSuccess && !query.isFetching ? selected.page : filters.page,
  }).toString();

  useEffect(() => {
    if (searchParams.toString() !== normalizedSearch) {
      setSearchParams(normalizedSearch, { replace: true });
    }
  }, [searchParams, normalizedSearch, setSearchParams]);

  function changeFilters(patch: Partial<CategoryFilters>, replace = false) {
    setSearchParams(
      (current) =>
        serializeCategoryFilters({
          ...parseCategoryFilters(current),
          page: 1,
          ...patch,
        }),
      { replace },
    );
  }

  const disabled = writing || query.isFetching || query.isError || !query.data;
  const forbidden =
    query.error instanceof ApiError && query.error.status === 403;
  const columns: DataTableColumn<AdminCategoryResponse, string>[] = [
    {
      id: "image",
      header: "Ảnh",
      cell: (category) =>
        category.imageUrl ? (
          <img
            src={category.imageUrl}
            alt=""
            loading="lazy"
            className="size-14 rounded-xl border border-border/70 bg-background/60 object-contain p-1.5"
          />
        ) : (
          <span className="inline-flex size-14 items-center justify-center rounded-xl border border-border/70 bg-background/60 text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-5" />
            <span className="sr-only">Chưa có ảnh</span>
          </span>
        ),
    },
    {
      id: "name",
      header: "Danh mục",
      align: "left",
      cell: (category) => (
        <div className="max-w-64 wrap-anywhere">
          <p className="font-semibold text-foreground">{category.name}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            #{category.id}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Trạng thái",
      align: "center",
      cell: (category) => (
        <CompactStatusBadge
          caption="Trạng thái danh mục"
          label={
            category.status === "ACTIVE" ? "Hoạt động" : "Ngừng hoạt động"
          }
          tone={category.status === "ACTIVE" ? "success" : "pending"}
          icon={category.status === "ACTIVE" ? CircleCheck : Pause}
        />
      ),
    },
    {
      id: "products",
      header: "Sản phẩm",
      cell: (category) => (
        <span className="font-medium tabular-nums">
          {category.totalProducts}
        </span>
      ),
    },
    {
      id: "updatedAt",
      header: "Cập nhật",
      cell: (category) => (
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatDateTime(category.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: (category) => (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={disabled}
            aria-label={`Sửa danh mục ${category.name}`}
            onClick={() => setDialog({ kind: "form", category, session })}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            <span>Sửa</span>
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={disabled}
            aria-label={`Xóa danh mục ${category.name}`}
            onClick={() => setDialog({ kind: "delete", category, session })}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            <span>Xóa</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Quản lý danh mục"
          description="Quản lý tên, trạng thái và ảnh của cả danh mục hoạt động lẫn ngừng hoạt động."
          actions={
            <Button
              type="button"
              disabled={disabled}
              onClick={() => setDialog({ kind: "form", session })}
              className="btn-sheen min-h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Tạo danh mục</span>
            </Button>
          }
        />

        <FilterBar>
          <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
            Tìm theo tên
            <input
              type="search"
              className={fieldClassName}
              value={filters.keyword}
              onChange={(event) =>
                changeFilters({ keyword: event.target.value }, true)
              }
              placeholder="Tên danh mục"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Trạng thái
            <select
              className={fieldClassName}
              value={filters.status}
              onChange={(event) => changeFilters({ status: event.target.value })}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Hoạt động</option>
              <option value="INACTIVE">Ngừng hoạt động</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Số dòng
            <select
              className={fieldClassName}
              value={filters.size}
              onChange={(event) =>
                changeFilters({
                  size:
                    CATEGORY_PAGE_SIZES.find(
                      (size) => size === Number(event.target.value),
                    ) ?? 10,
                })
              }
            >
              {CATEGORY_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} / trang
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            className="h-11 min-h-11 gap-1.5 rounded-xl px-4"
            onClick={() => setSearchParams({})}
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>Xóa bộ lọc</span>
          </Button>
        </FilterBar>

        <div aria-busy={query.isFetching} className="space-y-4">
          {query.isPending && (
            <div className="space-y-3">
              <p role="status" className="sr-only">
                Đang tải danh mục…
              </p>
              <SkeletonBlock className="h-5 w-32" />
              <div className="surface-elevated space-y-3 rounded-2xl border border-border/80 p-4">
                {[0, 1, 2, 3].map((index) => (
                  <SkeletonBlock key={index} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            </div>
          )}

          {query.isError && (
            <div
              role="alert"
              className="space-y-1.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            >
              <p className="flex items-start gap-2 font-medium">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{query.error.message}</span>
              </p>
              <p className="pl-6 text-xs">
                {forbidden
                  ? "Máy chủ từ chối quyền. Vui lòng đăng nhập lại để cập nhật phiên."
                  : query.data
                    ? "Dữ liệu đang hiển thị có thể đã cũ. Nhấn F5 để tải lại trang; nếu vừa lưu thành công, không cần lưu lần nữa."
                    : "Không tải được danh mục. Nhấn F5 để tải lại trang."}
              </p>
            </div>
          )}

          {query.data && (
            <>
              <p
                role="status"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground"
              >
                {query.isFetching && (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-3.5 text-primary motion-safe:animate-spin"
                  />
                )}
                <span>
                  <strong className="font-semibold text-foreground tabular-nums">
                    {selected.totalItems}
                  </strong>{" "}
                  danh mục{query.isFetching ? " · Đang cập nhật…" : ""}
                </span>
              </p>
              <DataTable
                caption="Danh sách danh mục"
                columns={columns}
                rows={selected.rows}
                rowKey={(category) => category.id}
                emptyMessage="Không có danh mục phù hợp."
              />
              <Pagination
                currentPage={selected.page}
                totalPages={selected.totalPages}
                isFetching={query.isFetching || writing}
                onPageChange={(page) => changeFilters({ page })}
                ariaLabel="Phân trang danh mục"
              />
            </>
          )}
        </div>

        {dialog &&
          isCurrentCategorySession(dialog.session) &&
          (dialog.kind === "form" ? (
            <CategoryFormDialog
              category={dialog.category}
              session={dialog.session}
              onClose={() => setDialog(null)}
            />
          ) : (
            <DeleteCategoryDialog
              category={dialog.category}
              session={dialog.session}
              onClose={() => setDialog(null)}
            />
          ))}
      </section>
    </PageTransition>
  );
}

export function AdminCategoriesPage() {
  const session = useCategorySession();
  return (
    <RequireRole roles={PERMISSIONS["category.manage"]}>
      {session && (
        <CategoriesContent
          key={`${session.userId}:${session.role}`}
          session={session}
        />
      )}
    </RequireRole>
  );
}
