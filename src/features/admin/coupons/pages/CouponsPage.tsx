import { AlertCircle, CheckCircle2, LoaderCircle, Search } from "lucide-react";
import { useEffect, useState, type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { formatVND } from "@/lib/format";
import { hasPermission } from "@/shared/auth/permissions";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import { CouponActionDialog } from "../components/CouponActionDialog";
import { CouponStatusBadge } from "../components/CouponStatusBadge";
import { COUPON_PAGE_SIZES, parseCouponFilters, selectCouponPage, serializeCouponFilters, type CouponFilters } from "../filters";
import { useAdminCoupons, useCouponsSession, type CouponsSession } from "../queries";
import { COUPON_STATUS_LABELS } from "../status";
import { formatCouponTime } from "../time";
import type { AdminCoupon } from "../types";

export function CouponsPage() {
  const snapshot = useCouponsSession();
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

  return <CouponsContent key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`} snapshot={snapshot} />;
}

function CouponsContent({ snapshot }: { snapshot: CouponsSession }) {
  const [search, setSearch] = useSearchParams();
  const filters = parseCouponFilters(search);
  const query = useAdminCoupons(snapshot);
  const [now, setNow] = useState(Date.now);
  const [notice, setNotice] = useState("");
  const [blocked, setBlocked] = useState(false);
  const result = selectCouponPage(query.data ?? [], filters, now);
  const canManage = hasPermission("coupon.manage", snapshot.role);
  const canonical = serializeCouponFilters({ ...filters, page: query.data ? result.page : filters.page }).toString();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (canonical !== search.toString()) setSearch(canonical, { replace: true });
  }, [canonical, search, setSearch]);

  function changeFilters(patch: Partial<CouponFilters>) {
    setSearch(serializeCouponFilters({ ...filters, page: 1, ...patch }));
  }

  const actionProps = {
    snapshot,
    blocked: blocked || query.isError || query.isFetching,
    onBlocked: () => setBlocked(true),
    onNotice: setNotice,
  };

  const columns: DataTableColumn<AdminCoupon, never>[] = [
    {
      id: "code",
      header: "Mã coupon",
      cell: (coupon) => (
        <span className="inline-flex max-w-48 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-primary wrap-anywhere">
          {coupon.code}
        </span>
      ),
    },
    {
      id: "discount",
      header: "Giảm giá",
      cell: (coupon) => (
        <span className="font-semibold text-primary tabular-nums">
          {coupon.discountType === "PERCENTAGE"
            ? `${coupon.discountValue}%`
            : formatVND(coupon.discountValue)}
        </span>
      ),
    },
    {
      id: "minimum",
      header: "Đơn tối thiểu",
      cell: (coupon) => (
        <span className="text-sm tabular-nums">
          {formatVND(coupon.minOrderValue)}
        </span>
      ),
    },
    {
      id: "usage",
      header: "Đã dùng / giới hạn",
      cell: (coupon) => (
        <span className="text-sm font-medium tabular-nums">
          {coupon.usedCount} / {coupon.usageLimit}
        </span>
      ),
    },
    {
      id: "period",
      header: "Hiệu lực (giờ VN)",
      cell: (coupon) => (
        <div className="space-y-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
          <p>Từ {formatCouponTime(coupon.startDate)}</p>
          <p>Đến {formatCouponTime(coupon.endDate)}</p>
        </div>
      ),
    },
    { id: "status", header: "Trạng thái", cell: (coupon) => <CouponStatusBadge coupon={coupon} now={now} /> },
  ];

  if (canManage) {
    columns.push({
      id: "actions",
      header: "Thao tác",
      cell: (coupon) => (
        <div className="flex flex-wrap justify-center gap-2">
          <CouponActionDialog coupon={coupon} {...actionProps} />
          <CouponActionDialog coupon={coupon} toggle {...actionProps} />
        </div>
      ),
    });
  }

  return (
    <PageTransition>
      <section className="space-y-6">
        <AdminPageHeader
          title="Quản lý coupon"
          description="Hiệu lực hiển thị theo giờ Việt Nam; checkout kiểm tra điều kiện và tính giảm giá trên máy chủ."
          actions={canManage ? <CouponActionDialog {...actionProps} /> : undefined}
        />
        {!canManage && (
          <p className="text-sm text-muted-foreground">
            Bạn có quyền xem danh sách coupon.
          </p>
        )}
        <CouponFiltersForm key={serializeCouponFilters(filters).toString()} filters={filters} onChange={changeFilters} />
        {notice && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-200"
          >
            <CheckCircle2 aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <p>{notice}</p>
          </div>
        )}
        {blocked && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              Thao tác ghi đã khóa. Hãy xác minh kết quả máy chủ trước khi mở lại trang để thao tác tiếp.
            </p>
          </div>
        )}
        {query.isPending && (
          <div className="space-y-3">
            <p role="status" className="sr-only">Đang tải coupon…</p>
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
              {query.error.message} Nhấn F5 để tải lại trang. Dữ liệu cũ nếu còn hiển thị có thể chưa cập nhật.
            </p>
          </div>
        )}
        {query.data && (
          <>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {query.isFetching && (
                <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin text-primary" />
              )}
              <span>
                {result.totalItems} coupon phù hợp{query.isFetching ? " • Đang cập nhật…" : ""}
              </span>
            </p>
            <DataTable caption="Danh sách coupon" columns={columns} rows={result.rows} rowKey={(coupon) => coupon.id} />
            <Pagination currentPage={result.page} totalPages={result.totalPages} isFetching={query.isFetching} onPageChange={(page) => changeFilters({ page })} />
          </>
        )}
      </section>
    </PageTransition>
  );
}

function CouponFiltersForm({ filters, onChange }: { filters: CouponFilters; onChange: (patch: Partial<CouponFilters>) => void }) {
  const [keyword, setKeyword] = useState(filters.keyword);
  const fieldClassName = "form-control";

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onChange({ keyword: keyword.trim() });
  }

  return (
    <form
      onSubmit={submit}
      className="surface-elevated flex flex-wrap items-end gap-4 rounded-2xl border border-border/80 p-4 shadow-md sm:p-5"
    >
      <label className="grid min-w-48 flex-1 gap-2 text-sm font-medium text-foreground">
        <span className="block">Tìm mã coupon</span>
        <input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Mã coupon"
          className={fieldClassName}
        />
      </label>
      <Button type="submit" className="btn-sheen h-11 min-h-11 gap-1.5 rounded-xl px-4">
        <Search aria-hidden="true" className="size-3.5" />
        <span>Tìm kiếm</span>
      </Button>
      <label className="grid gap-2 text-sm font-medium text-foreground">
        <span className="block">Trạng thái hiệu lực</span>
        <select
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as CouponFilters["status"] })}
          className={fieldClassName}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(COUPON_STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium text-foreground">
        <span className="block">Số dòng</span>
        <select
          value={filters.size}
          onChange={(event) => onChange({ size: Number(event.target.value) })}
          className={fieldClassName}
        >
          {COUPON_PAGE_SIZES.map((size) => (
            <option key={size} value={size}>{size} / trang</option>
          ))}
        </select>
      </label>
    </form>
  );
}
