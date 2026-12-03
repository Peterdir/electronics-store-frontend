import { AlertCircle, ClipboardCheck, Eye, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { Pagination } from "@/shared/components/Pagination";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { FilterBar } from "../../components/FilterBar";
import { ReturnRequestDrawer } from "../components/ReturnRequestDrawer";
import { parseReturnFilters, RETURN_PAGE_SIZES, serializeReturnFilters } from "../filters";
import { useAdminReturns, useReturnsSession, type ReturnsSession } from "../queries";
import { returnStatusLabels, type AdminReturnRequest, type ReturnFilters } from "../types";

export function ReturnRequestsPage() {
  const snapshot = useReturnsSession();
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
    <ReturnRequestsContent
      key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`}
      snapshot={snapshot}
    />
  );
}

function ReturnRequestsContent({ snapshot }: { snapshot: ReturnsSession }) {
  const [search, setSearch] = useSearchParams();
  const filters = parseReturnFilters(search);
  const canonicalSearch = serializeReturnFilters(filters).toString();
  const query = useAdminReturns(filters, snapshot);
  const [selected, setSelected] = useState<AdminReturnRequest | null>(null);
  const [blockedIds, setBlockedIds] = useState<Set<string>>(() => new Set());
  const [processed, setProcessed] = useState<Record<string, AdminReturnRequest>>({});

  useEffect(() => {
    if (search.toString() !== canonicalSearch) setSearch(canonicalSearch, { replace: true });
  }, [search, canonicalSearch, setSearch]);

  useEffect(() => {
    if (query.data && !query.isFetching && !query.isError && filters.page > Math.max(1, query.data.totalPages)) {
      setSearch(serializeReturnFilters({ status: filters.status, size: filters.size, page: Math.max(1, query.data.totalPages) }), { replace: true });
    }
  }, [query.data, query.isFetching, query.isError, filters.page, filters.status, filters.size, setSearch]);

  function changeFilters(patch: Partial<ReturnFilters>) {
    setSelected(null);
    setSearch(serializeReturnFilters({ ...filters, ...patch }));
  }

  const columns: DataTableColumn<AdminReturnRequest, never>[] = [
    {
      id: "id",
      header: "Yêu cầu",
      cell: (row) => (
        <span className="font-mono text-xs font-medium text-muted-foreground">
          #{row.id}
        </span>
      ),
    },
    {
      id: "order",
      header: "Đơn / dòng hàng",
      cell: (row) => (
        <div>
          <Link
            to={`/admin/orders/${row.orderId}`}
            className="font-mono text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            #{row.orderId}
          </Link>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Dòng #{row.orderItemId}
          </p>
        </div>
      ),
    },
    {
      id: "reason",
      header: "Lý do",
      align: "left",
      cell: (row) => (
        <p className="max-w-xs whitespace-pre-wrap wrap-anywhere text-sm">
          {row.reason}
        </p>
      ),
    },
    {
      id: "quantity",
      header: "Số lượng",
      cell: (row) => (
        <span className="font-medium tabular-nums">{row.quantity}</span>
      ),
    },
    {
      id: "status",
      header: "Trạng thái",
      cell: (row) => (
        <StatusBadge
          compact
          caption="Yêu cầu trả hàng"
          label={returnStatusLabels[row.status]}
          tone={row.status === "PENDING" ? "pending" : row.status === "APPROVED" ? "success" : "danger"}
          icon={ClipboardCheck}
        />
      ),
    },
    {
      id: "createdAt",
      header: "Ngày tạo",
      cell: (row) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Chi tiết",
      cell: (row) => (
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 rounded-xl"
          onClick={() => setSelected(row)}
        >
          <Eye aria-hidden="true" className="size-3.5" />
          <span>Xem yêu cầu #{row.id}</span>
        </Button>
      ),
    },
  ];
  const selectedRow = selected
    ? processed[selected.id] ?? query.data?.items.find((row) => row.id === selected.id) ?? selected
    : null;

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Yêu cầu trả hàng"
          description="Kiểm tra lý do, đối chiếu dòng đơn hàng và duyệt hoặc từ chối yêu cầu trả hàng."
        />
        <FilterBar>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Trạng thái
            <select
              value={filters.status}
              onChange={(event) => {
                const next = parseReturnFilters(new URLSearchParams({ status: event.target.value }));
                changeFilters({ status: next.status, page: 1 });
              }}
              className="form-control min-w-48"
            >
              {Object.entries(returnStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Số dòng mỗi trang
            <select
              value={filters.size}
              onChange={(event) => changeFilters({ size: Number(event.target.value), page: 1 })}
              className="form-control"
            >
              {RETURN_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size} / trang</option>
              ))}
            </select>
          </label>
        </FilterBar>
        {query.isPending && (
          <div className="space-y-3">
            <p role="status" className="sr-only">Đang tải yêu cầu trả hàng…</p>
            {Array.from({ length: 4 }, (_, index) => (
              <SkeletonBlock key={index} className="h-12 w-full rounded-xl" />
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
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {query.isFetching && (
                <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin text-primary" />
              )}
              <span>{query.data.totalItems} yêu cầu • Trang {filters.page}</span>
            </p>
            <DataTable
              caption="Danh sách yêu cầu trả hàng"
              rows={query.data.items}
              columns={columns}
              rowKey={(row) => row.id}
              emptyMessage="Không có yêu cầu ở trạng thái này."
            />
            <Pagination
              currentPage={filters.page}
              totalPages={query.data.totalPages}
              isFetching={query.isFetching}
              onPageChange={(page) => changeFilters({ page })}
            />
          </>
        )}
        {selectedRow && (
          <ReturnRequestDrawer
            key={selectedRow.id}
            request={selectedRow}
            snapshot={snapshot}
            blocked={blockedIds.has(selectedRow.id)}
            onBlocked={() => setBlockedIds((current) => new Set([...current, selectedRow.id]))}
            onSaved={(result) => {
              setSelected(result);
              setProcessed((current) => ({ ...current, [result.id]: result }));
            }}
            onClose={() => setSelected(null)}
          />
        )}
      </section>
    </PageTransition>
  );
}
