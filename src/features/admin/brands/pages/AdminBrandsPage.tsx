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
import { BrandFormDialog } from "../components/BrandFormDialog";
import { DeleteBrandDialog } from "../components/DeleteBrandDialog";
import {
  BRAND_PAGE_SIZES,
  parseBrandFilters,
  selectBrandPage,
  serializeBrandFilters,
  type BrandFilters,
} from "../filters";
import {
  isCurrentBrandSession,
  useAdminBrands,
  useBrandSession,
  useBrandWritesPending,
  type BrandSession,
} from "../queries";
import type { AdminBrandResponse } from "../types";

type OpenDialog = (
  | { kind: "form"; brand?: AdminBrandResponse }
  | { kind: "delete"; brand: AdminBrandResponse }
) & { session: BrandSession };

const fieldClassName = "form-control";

function BrandsContent({ session }: { session: BrandSession }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const query = useAdminBrands();
  const writing = useBrandWritesPending();
  const filters = parseBrandFilters(searchParams);
  const selected = selectBrandPage(query.data ?? [], filters);
  const normalizedSearch = serializeBrandFilters({
    ...filters,
    page: query.isSuccess && !query.isFetching ? selected.page : filters.page,
  }).toString();

  useEffect(() => {
    if (searchParams.toString() !== normalizedSearch) {
      setSearchParams(normalizedSearch, { replace: true });
    }
  }, [searchParams, normalizedSearch, setSearchParams]);

  function changeFilters(patch: Partial<BrandFilters>, replace = false) {
    setSearchParams(
      (current) =>
        serializeBrandFilters({
          ...parseBrandFilters(current),
          page: 1,
          ...patch,
        }),
      { replace },
    );
  }

  const disabled = writing || query.isFetching || query.isError || !query.data;
  const forbidden =
    query.error instanceof ApiError && query.error.status === 403;
  const columns: DataTableColumn<AdminBrandResponse, string>[] = [
    {
      id: "logo",
      header: "Logo",
      cell: (brand) =>
        brand.logo ? (
          <img
            src={brand.logo}
            alt=""
            loading="lazy"
            className="size-14 rounded-xl border border-border/70 bg-background/60 object-contain p-1.5"
          />
        ) : (
          <span className="inline-flex size-14 items-center justify-center rounded-xl border border-border/70 bg-background/60 text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-5" />
            <span className="sr-only">Chưa có logo</span>
          </span>
        ),
    },
    {
      id: "name",
      header: "Thương hiệu",
      align: "left",
      cell: (brand) => (
        <div className="max-w-64 wrap-anywhere">
          <p className="font-semibold text-foreground">{brand.name}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            #{brand.id}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Trạng thái",
      align: "center",
      cell: (brand) => (
        <CompactStatusBadge
          caption="Trạng thái thương hiệu"
          label={brand.status === "ACTIVE" ? "Hoạt động" : "Ngừng hoạt động"}
          tone={brand.status === "ACTIVE" ? "success" : "pending"}
          icon={brand.status === "ACTIVE" ? CircleCheck : Pause}
        />
      ),
    },
    {
      id: "products",
      header: "Sản phẩm",
      cell: (brand) => (
        <span className="font-medium tabular-nums">{brand.totalProducts}</span>
      ),
    },
    {
      id: "updatedAt",
      header: "Cập nhật",
      cell: (brand) => (
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatDateTime(brand.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: (brand) => (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={disabled}
            aria-label={`Sửa thương hiệu ${brand.name}`}
            onClick={() => setDialog({ kind: "form", brand, session })}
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
            aria-label={`Xóa thương hiệu ${brand.name}`}
            onClick={() => setDialog({ kind: "delete", brand, session })}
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
          title="Quản lý thương hiệu"
          description="Quản lý tên, trạng thái và logo của cả thương hiệu hoạt động lẫn ngừng hoạt động."
          actions={
            <Button
              type="button"
              disabled={disabled}
              onClick={() => setDialog({ kind: "form", session })}
              className="btn-sheen min-h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Tạo thương hiệu</span>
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
              placeholder="Tên thương hiệu"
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
                    BRAND_PAGE_SIZES.find(
                      (size) => size === Number(event.target.value),
                    ) ?? 10,
                })
              }
            >
              {BRAND_PAGE_SIZES.map((size) => (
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
                Đang tải thương hiệu…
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
                    : "Không tải được thương hiệu. Nhấn F5 để tải lại trang."}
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
                  thương hiệu{query.isFetching ? " · Đang cập nhật…" : ""}
                </span>
              </p>
              <DataTable
                caption="Danh sách thương hiệu"
                columns={columns}
                rows={selected.rows}
                rowKey={(brand) => brand.id}
                emptyMessage="Không có thương hiệu phù hợp."
              />
              <Pagination
                currentPage={selected.page}
                totalPages={selected.totalPages}
                isFetching={query.isFetching || writing}
                onPageChange={(page) => changeFilters({ page })}
                ariaLabel="Phân trang thương hiệu"
              />
            </>
          )}
        </div>

        {dialog &&
          isCurrentBrandSession(dialog.session) &&
          (dialog.kind === "form" ? (
            <BrandFormDialog
              brand={dialog.brand}
              session={dialog.session}
              onClose={() => setDialog(null)}
            />
          ) : (
            <DeleteBrandDialog
              brand={dialog.brand}
              session={dialog.session}
              onClose={() => setDialog(null)}
            />
          ))}
      </section>
    </PageTransition>
  );
}

export function AdminBrandsPage() {
  const session = useBrandSession();
  return (
    <RequireRole roles={PERMISSIONS["brand.manage"]}>
      {session && (
        <BrandsContent
          key={`${session.userId}:${session.role}`}
          session={session}
        />
      )}
    </RequireRole>
  );
}
