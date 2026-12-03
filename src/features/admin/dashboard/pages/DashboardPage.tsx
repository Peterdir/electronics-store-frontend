import {
  AlertCircle,
  AlertTriangle,
  DollarSign,
  LoaderCircle,
  ShoppingBag,
  UserPlus,
} from "lucide-react";
import { useSearchParams } from "react-router";
import { formatVND } from "@/lib/format";
import { RequireRole } from "@/shared/auth/guards";
import { PERMISSIONS } from "@/shared/auth/permissions";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { AdminPageHeader } from "../../components/AdminPageHeader";
import { DashboardCharts } from "../components/DashboardCharts";
import { DateRangeFilter } from "../components/DateRangeFilter";
import { LowStockTable } from "../components/LowStockTable";
import { StatCard } from "../components/StatCard";
import {
  parseDateRange,
  serializeDateRange,
  validateDateRange,
} from "../dateRange";
import {
  useAdminDashboard,
  useDashboardSession,
  type DashboardSession,
} from "../queries";

export function DashboardPage() {
  const snapshot = useDashboardSession();

  return (
    <RequireRole roles={PERMISSIONS["dashboard.view"]}>
      {snapshot && (
        <DashboardContent
          key={`${snapshot.userId}:${snapshot.role}:${snapshot.token}`}
          snapshot={snapshot}
        />
      )}
    </RequireRole>
  );
}

function DashboardContent({ snapshot }: { snapshot: DashboardSession }) {
  const [search, setSearch] = useSearchParams();
  const range = parseDateRange(search);
  const rangeError = validateDateRange(range);
  const query = useAdminDashboard(range, snapshot);
  const data = query.data;
  const stats = data?.stats;

  return (
    <PageTransition>
      <div className="space-y-6">
        <AdminPageHeader
          title="Dashboard vận hành"
          description="Theo dõi doanh thu, đơn hàng, khách hàng mới và cảnh báo tồn kho."
        />

        <DateRangeFilter
          key={serializeDateRange(range).toString()}
          range={range}
          onApply={(next) => setSearch(serializeDateRange(next))}
        />

        {rangeError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{rangeError} Chọn lại khoảng ngày để tiếp tục.</span>
          </p>
        ) : (
          <>
            {query.isPending && (
              <div className="space-y-6">
                <p role="status" className="sr-only">
                  Đang tải dashboard…
                </p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((index) => (
                    <SkeletonBlock
                      key={index}
                      className="h-28 w-full rounded-2xl"
                    />
                  ))}
                </div>
                <div className="grid gap-4 xl:grid-cols-2">
                  <SkeletonBlock className="h-72 w-full rounded-2xl" />
                  <SkeletonBlock className="h-72 w-full rounded-2xl" />
                </div>
              </div>
            )}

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
                  {query.error.message}{" "}
                  {data
                    ? "Số liệu dưới đây là dữ liệu đã tải trước đó. "
                    : ""}
                  Nhấn F5 để tải lại trang; nếu bị từ chối quyền, hãy đăng nhập
                  lại bằng tài khoản phù hợp.
                </span>
              </p>
            )}

            {data && (
              <div className="space-y-6" aria-busy={query.isFetching}>
                {query.isFetching && (
                  <p
                    role="status"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-3.5 motion-safe:animate-spin"
                    />
                    <span>Đang cập nhật số liệu…</span>
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    label="Doanh thu"
                    value={
                      stats?.totalRevenue == null
                        ? "—"
                        : formatVND(stats.totalRevenue)
                    }
                    numericValue={stats?.totalRevenue}
                    format={formatVND}
                    icon={DollarSign}
                    tone="primary"
                  />
                  <StatCard
                    label="Tổng đơn hàng"
                    value={String(stats?.totalOrders ?? "—")}
                    numericValue={stats?.totalOrders}
                    icon={ShoppingBag}
                    tone="info"
                  />
                  <StatCard
                    label="Khách hàng mới"
                    value={String(stats?.newUsers ?? "—")}
                    numericValue={stats?.newUsers}
                    icon={UserPlus}
                    tone="success"
                  />
                  <StatCard
                    label="Biến thể tồn thấp"
                    value={String(stats?.lowStockCount ?? "—")}
                    numericValue={stats?.lowStockCount}
                    icon={AlertTriangle}
                    tone="warning"
                  />
                </div>

                <DashboardCharts
                  points={data.revenueChart ?? []}
                  distribution={data.orderStatusDistribution ?? []}
                />

                <LowStockTable items={data.lowStockAlerts ?? []} />
              </div>
            )}
          </>
        )}
      </div>
    </PageTransition>
  );
}
