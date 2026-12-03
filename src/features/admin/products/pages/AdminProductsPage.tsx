import {
  AlertCircle,
  ImageOff,
  LoaderCircle,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDateTime, formatVND } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { ProductStatus } from "@/shared/types/enums";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { FilterBar } from "../../components/FilterBar";
import { ProductStatusBadge } from "../components/ProductStatusBadge";
import {
  ADMIN_PRODUCT_PAGE_SIZES,
  parseAdminProductsFilters,
  productStatusLabels,
  serializeAdminProductsFilters,
  toAdminProductsParams,
} from "../filters";
import {
  useAdminProductBrands,
  useAdminProductCategories,
  useAdminProducts,
} from "../queries";
import type {
  AdminProductListResponse,
  AdminProductsFilters,
  AdminProductSortBy,
} from "../types";

function ProductThumbnail({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/70 bg-background/60 p-1">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span role="img" aria-label="Không có ảnh sản phẩm">
          <ImageOff aria-hidden="true" className="size-5 text-muted-foreground" />
        </span>
      )}
    </div>
  );
}

const columns: readonly DataTableColumn<
  AdminProductListResponse,
  AdminProductSortBy
>[] = [
  {
    id: "name",
    header: "Sản phẩm",
    sortBy: "name",
    align: "left",
    cell: (product) => (
      <div className="flex max-w-80 items-center gap-3">
        <ProductThumbnail
          key={product.primaryImageUrl}
          src={product.primaryImageUrl}
        />
        <div className="min-w-0 wrap-anywhere">
          <Link
            to={`/admin/products/${product.id}/edit`}
            className="font-semibold text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            aria-label={`Sửa sản phẩm ${product.name}`}
          >
            {product.name}
          </Link>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            #{product.id}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "category",
    header: "Danh mục",
    cell: (product) => product.categoryName ?? "Chưa có danh mục",
  },
  {
    id: "brand",
    header: "Thương hiệu",
    cell: (product) => product.brandName ?? "Chưa có thương hiệu",
  },
  {
    id: "basePrice",
    header: "Giá cơ bản",
    sortBy: "basePrice",
    cell: (product) => (
      <span className="font-semibold whitespace-nowrap text-primary tabular-nums">
        {formatVND(product.basePrice)}
      </span>
    ),
  },
  {
    id: "status",
    header: "Trạng thái",
    align: "center",
    cell: (product) => <ProductStatusBadge status={product.status} />,
  },
  {
    id: "totalStock",
    header: "Tổng tồn",
    cell: (product) => (
      <span className="font-medium tabular-nums">{product.totalStock}</span>
    ),
  },
  {
    id: "variantCount",
    header: "Số biến thể",
    cell: (product) => (
      <span className="tabular-nums">{product.variantCount}</span>
    ),
  },
  {
    id: "createdAt",
    header: "Ngày tạo",
    sortBy: "createdAt",
    cell: (product) => (
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatDateTime(product.createdAt)}
      </span>
    ),
  },
];

const fieldClassName = "form-control";

export function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseAdminProductsFilters(searchParams);
  const normalizedSearch = serializeAdminProductsFilters(filters).toString();
  const isCanonical = normalizedSearch === searchParams.toString();
  const debouncedKeyword = useDebounce(filters.keyword, 350);
  const isDebouncing = filters.keyword !== debouncedKeyword;
  const categories = useAdminProductCategories();
  const brands = useAdminProductBrands();
  const query = useAdminProducts(
    toAdminProductsParams(filters),
    isCanonical && !isDebouncing,
  );
  const data = query.data;
  const lastPage = data ? Math.max(1, data.totalPages) : undefined;

  useEffect(() => {
    if (!isCanonical) setSearchParams(normalizedSearch, { replace: true });
  }, [isCanonical, normalizedSearch, setSearchParams]);

  useEffect(() => {
    if (
      !isCanonical ||
      isDebouncing ||
      query.isFetching ||
      query.isError ||
      lastPage === undefined ||
      filters.page <= lastPage
    ) {
      return;
    }
    setSearchParams(
      (current) =>
        serializeAdminProductsFilters({
          ...parseAdminProductsFilters(current),
          page: lastPage,
        }),
      { replace: true },
    );
  }, [
    isCanonical,
    isDebouncing,
    query.isFetching,
    query.isError,
    lastPage,
    filters.page,
    setSearchParams,
  ]);

  function changeFilters(
    patch: Partial<Omit<AdminProductsFilters, "page">>,
    replace = false,
  ) {
    setSearchParams(
      (current) =>
        serializeAdminProductsFilters({
          ...parseAdminProductsFilters(current),
          ...patch,
          page: 1,
        }),
      { replace },
    );
  }

  function changePage(page: number) {
    setSearchParams((current) =>
      serializeAdminProductsFilters({
        ...parseAdminProductsFilters(current),
        page,
      }),
    );
  }

  function changeSort(sortBy: AdminProductSortBy) {
    changeFilters({
      sortBy,
      direction:
        filters.sortBy === sortBy && filters.direction === "asc"
          ? "desc"
          : "asc",
    });
  }

  const correctingPage =
    !query.isError && lastPage !== undefined && filters.page > lastPage;
  const waiting =
    !isCanonical ||
    isDebouncing ||
    (query.isPending && !query.isError) ||
    correctingPage;
  const missingCategory =
    filters.categoryId &&
    !categories.data?.some((category) => category.id === filters.categoryId);
  const missingBrand =
    filters.brandId &&
    !brands.data?.some((brand) => brand.id === filters.brandId);

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Quản lý sản phẩm"
          description="Tìm theo tên hoặc mô tả, bao gồm sản phẩm đang bán, ngừng bán và đang ẩn."
          actions={
            <Link
              to="/admin/products/new"
              className="btn-sheen inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Tạo sản phẩm</span>
            </Link>
          }
        />

        <FilterBar>
          <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
            Tìm kiếm sản phẩm
            <input
              type="search"
              className={fieldClassName}
              value={filters.keyword}
              placeholder="Tên hoặc mô tả sản phẩm"
              onChange={(event) =>
                changeFilters({ keyword: event.target.value }, true)
              }
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Trạng thái
            <select
              className={fieldClassName}
              value={filters.status ?? ""}
              onChange={(event) =>
                changeFilters({
                  status: Object.values(ProductStatus).find(
                    (status) => status === event.target.value,
                  ),
                })
              }
            >
              <option value="">Tất cả trạng thái</option>
              {Object.values(ProductStatus).map((status) => (
                <option key={status} value={status}>
                  {productStatusLabels[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Danh mục
            <select
              className={`${fieldClassName} max-w-48`}
              value={filters.categoryId ?? ""}
              onChange={(event) =>
                changeFilters({ categoryId: event.target.value || undefined })
              }
            >
              <option value="">Tất cả danh mục</option>
              {missingCategory && (
                <option value={filters.categoryId}>
                  Danh mục #{filters.categoryId} (chưa có trong lựa chọn)
                </option>
              )}
              {categories.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.status === "INACTIVE" ? " (ngừng hoạt động)" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Thương hiệu
            <select
              className={`${fieldClassName} max-w-48`}
              value={filters.brandId ?? ""}
              onChange={(event) =>
                changeFilters({ brandId: event.target.value || undefined })
              }
            >
              <option value="">Tất cả thương hiệu</option>
              {missingBrand && (
                <option value={filters.brandId}>
                  Thương hiệu #{filters.brandId} (chưa có trong lựa chọn)
                </option>
              )}
              {brands.data?.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                  {brand.status === "INACTIVE" ? " (ngừng hoạt động)" : ""}
                </option>
              ))}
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
                    ADMIN_PRODUCT_PAGE_SIZES.find(
                      (size) => String(size) === event.target.value,
                    ) ?? 10,
                })
              }
            >
              {ADMIN_PRODUCT_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} / trang
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            type="button"
            className="h-11 min-h-11 gap-1.5 rounded-xl px-4"
            onClick={() =>
              setSearchParams(
                serializeAdminProductsFilters(
                  parseAdminProductsFilters(new URLSearchParams()),
                ),
              )
            }
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>Xóa bộ lọc</span>
          </Button>
        </FilterBar>

        {categories.isPending && (
          <p role="status" className="text-xs text-muted-foreground">
            Đang tải lựa chọn danh mục…
          </p>
        )}
        {brands.isPending && (
          <p role="status" className="text-xs text-muted-foreground">
            Đang tải lựa chọn thương hiệu…
          </p>
        )}
        {categories.isError && (
          <div
            role="alert"
            className="space-y-1.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p className="flex items-start gap-2 font-medium">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                Không cập nhật được lựa chọn danh mục:{" "}
                {categories.error.message} Bộ lọc hiện tại vẫn được giữ.
              </span>
            </p>
            <p className="pl-6 text-xs">Nhấn F5 để tải lại trang.</p>
          </div>
        )}
        {brands.isError && (
          <div
            role="alert"
            className="space-y-1.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p className="flex items-start gap-2 font-medium">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                Không cập nhật được lựa chọn thương hiệu: {brands.error.message}{" "}
                Bộ lọc hiện tại vẫn được giữ.
              </span>
            </p>
            <p className="pl-6 text-xs">Nhấn F5 để tải lại trang.</p>
          </div>
        )}

        <div aria-busy={waiting || query.isFetching} className="space-y-4">
          {waiting ? (
            <div className="space-y-3">
              <p role="status" className="sr-only">
                {isDebouncing
                  ? "Đang chờ bạn nhập xong…"
                  : "Đang tải sản phẩm…"}
              </p>
              <SkeletonBlock className="h-6 w-48" />
              <div className="surface-elevated space-y-3 rounded-2xl border border-border/80 p-4">
                {[0, 1, 2, 3].map((index) => (
                  <SkeletonBlock key={index} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            </div>
          ) : !data ? (
            <div
              role="alert"
              className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-destructive"
            >
              <p className="flex items-start gap-2 text-sm font-medium">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>
                  {query.error?.message || "Không tải được danh sách sản phẩm."}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-3 pl-6 text-sm">
                <p>Nhấn F5 để tải lại trang.</p>
                {filters.page > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => changePage(1)}
                  >
                    Về trang đầu
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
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
                    <span>
                      Không cập nhật được danh sách: {query.error.message} Dữ
                      liệu dưới đây có thể chưa mới nhất.
                    </span>
                  </p>
                  <p className="pl-6 text-xs">Nhấn F5 để tải lại trang.</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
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
                    {query.isFetching ? "Đang cập nhật… " : ""}Tìm thấy{" "}
                    <strong className="font-semibold text-foreground tabular-nums">
                      {data.totalItems}
                    </strong>{" "}
                    sản phẩm.
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Tổng tồn và số biến thể do máy chủ tính, bao gồm cả biến thể
                  ngừng bán.
                </p>
              </div>

              <DataTable
                caption="Danh sách sản phẩm quản trị"
                columns={columns}
                rows={data.items}
                rowKey={(product) => product.id}
                sortBy={filters.sortBy}
                direction={filters.direction}
                onSort={changeSort}
                emptyMessage="Không có sản phẩm phù hợp với bộ lọc."
              />
              <Pagination
                ariaLabel="Phân trang sản phẩm quản trị"
                currentPage={filters.page}
                totalPages={data.totalPages}
                isFetching={query.isFetching}
                onPageChange={changePage}
              />
            </>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
