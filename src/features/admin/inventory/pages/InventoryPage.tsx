import {
  AlertCircle,
  History,
  LoaderCircle,
  Package,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { isPositiveLongId } from "@/shared/types/common";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { FilterBar } from "../../components/FilterBar";
import { AdjustStockDialog } from "../components/AdjustStockDialog";
import { InventoryHistoryDrawer } from "../components/InventoryHistoryDrawer";
import {
  INVENTORY_PAGE_SIZES,
  inventoryStatusLabels,
  parseInventoryFilters,
  selectInventoryPage,
  serializeInventoryFilters,
  toInventoryParams,
  validateInventoryFilters,
  type InventoryFilters,
  type InventorySort,
} from "../filters";
import {
  isCurrentInventorySession,
  useAdminInventory,
  useInventorySession,
  type InventorySession,
} from "../queries";
import { inventoryStatuses, type InventoryResponse } from "../types";

const columns: readonly DataTableColumn<InventoryResponse, InventorySort>[] = [
  {
    id: "productName",
    header: "Sản phẩm",
    sortBy: "productName",
    align: "left",
    cell: (item) => (
      <div className="max-w-80 wrap-anywhere">
        {isPositiveLongId(item.productId ?? undefined) ? (
          <Link
            className="font-semibold text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            to={`/admin/products/${item.productId}/edit`}
          >
            {item.productName || "Sản phẩm không có tên"}
          </Link>
        ) : (
          <span>{item.productName || "Sản phẩm không còn tham chiếu"}</span>
        )}
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Mã sản phẩm: {item.productId ?? "—"}
        </p>
      </div>
    ),
  },
  {
    id: "sku",
    header: "SKU / biến thể",
    sortBy: "sku",
    cell: (item) => (
      <div className="max-w-64 wrap-anywhere">
        <span className="font-mono text-xs font-medium text-foreground">
          {item.sku || "Chưa có SKU"}
        </span>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Mã biến thể: {item.variantId ?? "—"}
        </p>
      </div>
    ),
  },
  {
    id: "id",
    header: "Mã kho",
    cell: (item) => (
      <span className="font-mono text-xs text-muted-foreground">{item.id}</span>
    ),
  },
  {
    id: "quantity",
    header: "Tồn kho",
    sortBy: "quantity",
    cell: (item) => (
      <span className="font-semibold text-foreground tabular-nums">
        {item.quantity?.toLocaleString("vi-VN") ?? "Chưa có dữ liệu"}
      </span>
    ),
  },
  {
    id: "status",
    header: "Trạng thái kho",
    align: "center",
    cell: (item) => (
      <StatusBadge
        caption="Tồn kho"
        label={inventoryStatusLabels[item.status] ?? "Không xác định"}
        tone={
          item.status === "IN_STOCK"
            ? "success"
            : item.status === "LOW_STOCK"
              ? "pending"
              : "danger"
        }
        icon={Package}
        compact
      />
    ),
  },
  {
    id: "updatedAt",
    header: "Cập nhật",
    sortBy: "updatedAt",
    cell: (item) => (
      <span className="text-xs text-muted-foreground tabular-nums">
        {item.updatedAt ? formatDateTime(item.updatedAt) : "—"}
      </span>
    ),
  },
];

const fieldClassName = "form-control min-w-0";

export function InventoryPage() {
  const session = useInventorySession();
  const [dialog, setDialog] = useState<{
    kind: "adjust" | "history";
    item: InventoryResponse;
    session: InventorySession;
  } | null>(null);
  const actionColumns: readonly DataTableColumn<
    InventoryResponse,
    InventorySort
  >[] = [
    ...columns,
    {
      id: "actions",
      header: "Thao tác",
      align: "center",
      cell: (item) => (
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={
              !isPositiveLongId(item.id) || !isCurrentInventorySession(session)
            }
            aria-label={`Điều chỉnh kho ${item.sku || item.id}`}
            onClick={() => {
              if (session) setDialog({ kind: "adjust", item, session });
            }}
          >
            <SlidersHorizontal aria-hidden="true" className="size-3.5" />
            <span>Điều chỉnh</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={
              !isPositiveLongId(item.id) || !isCurrentInventorySession(session)
            }
            aria-label={`Lịch sử kho ${item.sku || item.id}`}
            onClick={() => {
              if (session) setDialog({ kind: "history", item, session });
            }}
          >
            <History aria-hidden="true" className="size-3.5" />
            <span>Lịch sử</span>
          </Button>
        </div>
      ),
    },
  ];
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = parseInventoryFilters(searchParams);
  const canonical = serializeInventoryFilters(filters).toString();
  const isCanonical = canonical === searchParams.toString();
  const validationError = validateInventoryFilters(filters);
  const query = useAdminInventory(
    toInventoryParams(filters),
    isCanonical && !validationError,
  );
  const data = query.data ? selectInventoryPage(query.data, filters) : undefined;
  const page = data?.page;

  useEffect(() => {
    if (!isCanonical) setSearchParams(canonical, { replace: true });
  }, [isCanonical, canonical, setSearchParams]);

  useEffect(() => {
    if (
      !isCanonical ||
      validationError ||
      query.isFetching ||
      query.isError ||
      page === undefined ||
      page === filters.page
    ) {
      return;
    }
    setSearchParams(
      (current) =>
        serializeInventoryFilters({
          ...parseInventoryFilters(current),
          page,
        }),
      { replace: true },
    );
  }, [
    isCanonical,
    validationError,
    query.isFetching,
    query.isError,
    page,
    filters.page,
    setSearchParams,
  ]);

  function changeFilters(patch: Partial<InventoryFilters>, replace = false) {
    setSearchParams(
      (current) =>
        serializeInventoryFilters({
          ...parseInventoryFilters(current),
          ...patch,
          page: 1,
        }),
      { replace },
    );
  }

  function changePage(nextPage: number) {
    setSearchParams((current) =>
      serializeInventoryFilters({
        ...parseInventoryFilters(current),
        page: nextPage,
      }),
    );
  }

  function changeSort(sortBy: InventorySort) {
    changeFilters({
      sortBy,
      direction:
        filters.sortBy === sortBy && filters.direction === "asc"
          ? "desc"
          : "asc",
    });
  }

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Quản lý tồn kho"
          description="Tra cứu tồn theo SKU, tên sản phẩm, trạng thái và khoảng số lượng."
        />

        <FilterBar>
          <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
            SKU hoặc tên sản phẩm
            <input
              type="search"
              className={fieldClassName}
              value={filters.keyword}
              placeholder="Nhập SKU hoặc tên sản phẩm"
              onChange={(event) =>
                changeFilters({ keyword: event.target.value }, true)
              }
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Trạng thái
            <select
              className={fieldClassName}
              value={filters.status}
              onChange={(event) =>
                changeFilters({
                  status:
                    inventoryStatuses.find(
                      (status) => status === event.target.value,
                    ) ?? "",
                })
              }
            >
              <option value="">Tất cả</option>
              {inventoryStatuses.map((status) => (
                <option key={status} value={status}>
                  {inventoryStatusLabels[status]}
                </option>
              ))}
            </select>
          </label>

          {(["minQuantity", "maxQuantity"] as const).map((key) => (
            <label key={key} className="grid gap-2 text-sm font-medium text-foreground">
              {key === "minQuantity" ? "Tồn tối thiểu" : "Tồn tối đa"}
              <input
                type="text"
                inputMode="numeric"
                className={`${fieldClassName} w-28`}
                value={filters[key]}
                aria-invalid={Boolean(validationError)}
                aria-describedby={
                  validationError ? "inventory-filter-error" : undefined
                }
                onChange={(event) =>
                  changeFilters({ [key]: event.target.value }, true)
                }
              />
            </label>
          ))}

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Số dòng
            <select
              className={fieldClassName}
              value={filters.size}
              onChange={(event) =>
                changeFilters({
                  size:
                    INVENTORY_PAGE_SIZES.find(
                      (size) => String(size) === event.target.value,
                    ) ?? 10,
                })
              }
            >
              {INVENTORY_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          <Button
            variant="outline"
            className="h-11 min-h-11 gap-1.5 rounded-xl px-4"
            onClick={() => setSearchParams({})}
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>Xóa bộ lọc</span>
          </Button>
        </FilterBar>

        {validationError ? (
          <p
            id="inventory-filter-error"
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{validationError}</span>
          </p>
        ) : (
          <div className="space-y-4" aria-busy={query.isFetching}>
            {!isCanonical || query.isPending ? (
              <div className="space-y-3">
                <p role="status" className="sr-only">
                  Đang tải tồn kho…
                </p>
                <SkeletonBlock className="h-5 w-44" />
                <div className="surface-elevated space-y-3 rounded-2xl border border-border/80 p-4">
                  {[0, 1, 2, 3].map((index) => (
                    <SkeletonBlock
                      key={index}
                      className="h-14 w-full rounded-xl"
                    />
                  ))}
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
                        {query.error.message}
                        {data
                          ? " Dữ liệu dưới đây có thể chưa mới nhất."
                          : ""}
                      </span>
                    </p>
                    <p className="pl-6 text-xs">Nhấn F5 để tải lại trang.</p>
                  </div>
                )}
                {data && (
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
                        {query.isFetching ? "Đang cập nhật… " : ""}Tìm thấy{" "}
                        <strong className="font-semibold text-foreground tabular-nums">
                          {data.totalItems}
                        </strong>{" "}
                        bản ghi kho.
                      </span>
                    </p>
                    <DataTable
                      caption="Danh sách tồn kho"
                      columns={actionColumns}
                      rows={data.rows}
                      rowKey={(item) => item.id}
                      sortBy={filters.sortBy}
                      direction={filters.direction}
                      onSort={changeSort}
                      emptyMessage="Không có tồn kho phù hợp với bộ lọc."
                    />
                    <Pagination
                      ariaLabel="Phân trang tồn kho"
                      currentPage={data.page}
                      totalPages={data.totalPages}
                      isFetching={query.isFetching}
                      onPageChange={changePage}
                    />
                  </>
                )}
              </>
            )}
          </div>
        )}

        {dialog &&
          isCurrentInventorySession(dialog.session) &&
          (dialog.kind === "adjust" ? (
            <AdjustStockDialog
              item={dialog.item}
              session={dialog.session}
              onClose={() => setDialog(null)}
              onHistory={() => setDialog({ ...dialog, kind: "history" })}
            />
          ) : (
            <InventoryHistoryDrawer
              item={dialog.item}
              session={dialog.session}
              onClose={() => setDialog(null)}
            />
          ))}
      </section>
    </PageTransition>
  );
}
