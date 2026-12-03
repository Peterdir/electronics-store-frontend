import {
  AlertCircle,
  LoaderCircle,
  Package,
  RefreshCw,
} from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/shared/components/Pagination";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { OrderStatus } from "@/shared/types/enums";
import { OrderCard } from "../components/OrderCard";
import { OrderStatusTabs } from "../components/OrderStatusTabs";
import { useGetOrders } from "../queries";

function parseStatus(value: string | null): OrderStatus | undefined {
  return Object.values(OrderStatus).find((status) => status === value);
}

function parsePage(value: string | null): number {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page <= 2_147_483_647 ? page : 1;
}

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get("status");
  const status = parseStatus(rawStatus);
  const invalidStatus = rawStatus !== null && !status;

  const currentPage = invalidStatus
    ? 1
    : parsePage(searchParams.get("page"));

  const normalized = new URLSearchParams(searchParams);

  if (status) {
    normalized.set("status", status);
  } else {
    normalized.delete("status");
  }

  normalized.set("page", String(currentPage));

  const normalizedSearch = normalized.toString();
  const isCanonical = normalizedSearch === searchParams.toString();

  useEffect(() => {
    if (!isCanonical) {
      setSearchParams(normalizedSearch, { replace: true });
    }
  }, [isCanonical, normalizedSearch, setSearchParams]);

  const ordersQuery = useGetOrders(
    {
      orderStatus: status,
      page: currentPage - 1,
      size: 10,
      sortBy: "createdAt",
      direction: "desc",
    },
    isCanonical,
  );

  const data = ordersQuery.data;
  const totalPages = data?.totalPages;

  useEffect(() => {
    if (
      !isCanonical ||
      ordersQuery.isFetching ||
      ordersQuery.isError ||
      totalPages === undefined
    ) {
      return;
    }

    const lastPage = Math.max(1, totalPages);

    if (currentPage <= lastPage) return;

    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set("page", String(lastPage));
        return next;
      },
      { replace: true },
    );
  }, [
    isCanonical,
    ordersQuery.isFetching,
    ordersQuery.isError,
    totalPages,
    currentPage,
    setSearchParams,
  ]);

  function changeStatus(nextStatus: OrderStatus | undefined) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);

      if (nextStatus) {
        next.set("status", nextStatus);
      } else {
        next.delete("status");
      }

      next.set("page", "1");

      return next;
    });
  }

  function changePage(nextPage: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set("page", String(nextPage));
      return next;
    });
  }

  const correctingPage =
    !ordersQuery.isError &&
    data !== undefined &&
    currentPage > Math.max(1, data.totalPages);

  return (
    <PageTransition>
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
            >
              <Package className="size-5" />
            </span>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Đơn hàng của tôi
              </h1>
              <p className="text-sm text-muted-foreground">
                Theo dõi tiến trình xử lý, vận chuyển và chi tiết thanh toán.
              </p>
            </div>
          </div>

          {data && ordersQuery.isFetching && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-3.5 motion-safe:animate-spin"
              />
              <span>Đang cập nhật đơn hàng…</span>
            </p>
          )}
        </div>

        <OrderStatusTabs value={status} onChange={changeStatus} />

        {!isCanonical || ordersQuery.isPending || correctingPage ? (
          <div className="space-y-4">
            <p role="status" className="sr-only">
              Đang tải đơn hàng…
            </p>
            {[0, 1].map((index) => (
              <div
                key={index}
                className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-5"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div className="space-y-2">
                    <SkeletonBlock className="h-5 w-40" />
                    <SkeletonBlock className="h-4 w-48" />
                  </div>
                  <div className="flex gap-2">
                    <SkeletonBlock className="h-7 w-28 rounded-full" />
                    <SkeletonBlock className="h-7 w-28 rounded-full" />
                  </div>
                </div>
                <SkeletonBlock className="h-12 w-full rounded-xl" />
                <div className="flex justify-between gap-3 border-t border-border/60 pt-4">
                  <SkeletonBlock className="h-4 w-44" />
                  <SkeletonBlock className="h-8 w-32 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : !data ? (
          <div
            role="alert"
            className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5"
          >
            <p className="flex items-start gap-2 text-sm font-medium text-destructive">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                {ordersQuery.error?.message ||
                  "Không tải được danh sách đơn hàng."}
              </span>
            </p>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="gap-2 rounded-xl"
                disabled={ordersQuery.isFetching}
                onClick={() => void ordersQuery.refetch()}
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                <span>Thử lại</span>
              </Button>

              {currentPage > 1 && (
                <Button
                  type="button"
                  variant="outline"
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
            {ordersQuery.isError && (
              <div
                role="alert"
                className="space-y-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
              >
                <p>
                  Không cập nhật được đơn hàng. Dữ liệu đang hiển thị có thể
                  chưa mới nhất.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-xl"
                  disabled={ordersQuery.isFetching}
                  onClick={() => void ordersQuery.refetch()}
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  <span>Thử lại</span>
                </Button>
              </div>
            )}

            {data.items.length === 0 ? (
              <div className="surface-elevated flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 p-10 text-center">
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary"
                >
                  <Package className="size-6" />
                </span>
                <p className="text-sm text-muted-foreground">
                  {status
                    ? "Chưa có đơn hàng ở trạng thái này."
                    : "Bạn chưa có đơn hàng."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {data.items.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}

            <Pagination
              ariaLabel="Phân trang đơn hàng"
              currentPage={currentPage}
              totalPages={data.totalPages}
              isFetching={ordersQuery.isFetching}
              onPageChange={changePage}
            />
          </>
        )}
      </section>
    </PageTransition>
  );
}
