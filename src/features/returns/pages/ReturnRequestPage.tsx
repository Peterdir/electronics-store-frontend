import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Package,
  RefreshCw,
  Undo2,
} from "lucide-react";
import * as m from "motion/react-m";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useOrderDetail } from "@/features/orders/queries";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/shared/api/errors";
import { useSession } from "@/shared/auth/session.store";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import { isPositiveLongId, type ID } from "@/shared/types/common";
import { ReturnRequestForm } from "../components/ReturnRequestForm";
import { getReturnEligibility } from "../eligibility";
import { useCreateReturnRequest } from "../queries";
import type { ReturnRequestResponse } from "../types";

const ordersPath = "/account/orders";

function ReturnReceipt({ request }: { request: ReturnRequestResponse }) {
  return (
    <section className="surface-elevated relative space-y-5 overflow-hidden rounded-2xl border border-emerald-500/35 p-5 shadow-xl sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <m.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING_SNAPPY}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
          >
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </m.span>
          <h2
            role="status"
            className="text-lg font-semibold text-foreground"
          >
            Đã gửi yêu cầu trả hàng
          </h2>
        </div>

        <StatusBadge
          caption="Trạng thái yêu cầu"
          label="Chờ xử lý"
          tone="pending"
          icon={Clock}
        />
      </div>

      <dl className="grid gap-4 rounded-xl border border-border/70 bg-background/45 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Mã yêu cầu</dt>
          <dd className="mt-0.5 font-semibold text-primary tabular-nums wrap-anywhere">
            #{request.id}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Ngày gửi</dt>
          <dd className="mt-0.5 text-foreground">
            {formatDateTime(request.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Số lượng trả</dt>
          <dd className="mt-0.5 font-medium text-foreground tabular-nums">
            {request.quantity}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Ảnh đã gửi</dt>
          <dd className="mt-0.5 font-medium text-foreground tabular-nums">
            {request.imageUrls.length}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-muted-foreground">Lý do trả hàng</dt>
          <dd className="mt-0.5 text-foreground wrap-anywhere">
            {request.reason}
          </dd>
        </div>
        {request.description && (
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Mô tả</dt>
            <dd className="mt-0.5 text-foreground whitespace-pre-wrap wrap-anywhere">
              {request.description}
            </dd>
          </div>
        )}
      </dl>

      <p className="text-sm text-muted-foreground">
        Hãy lưu mã yêu cầu để liên hệ cửa hàng khi cần kiểm tra tiến độ.
      </p>
    </section>
  );
}

function ReturnRequestContent({
  orderId,
  orderItemId,
}: {
  orderId: ID;
  orderItemId: ID;
}) {
  const orderQuery = useOrderDetail(orderId, true);
  const { receipt, error, sending, submit } = useCreateReturnRequest(
    orderId,
    orderItemId,
  );
  const orderError =
    orderQuery.error instanceof ApiError ? orderQuery.error : undefined;

  if (receipt) return <ReturnReceipt request={receipt} />;
  if (error?.status === 409) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
      >
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-amber-300"
        />
        <span>
          Sản phẩm này đã có yêu cầu trả hàng. Hãy liên hệ cửa hàng với mã đơn
          để kiểm tra.
        </span>
      </p>
    );
  }
  if (
    error?.status === 403 ||
    orderError?.status === 403 ||
    (orderError?.status === 400 &&
      orderError.message === "You do not have permission to view this order.")
  ) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Bạn không có quyền yêu cầu trả hàng cho sản phẩm này.</span>
      </p>
    );
  }
  if (error?.status === 404 || orderError?.status === 404) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Không tìm thấy đơn hàng hoặc sản phẩm cần trả.</span>
      </p>
    );
  }

  const retry = orderQuery.isError && (
    <div
      className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4"
      role="alert"
    >
      <p className="flex items-start gap-2 text-sm font-medium text-destructive">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>Không tải được chi tiết đơn hàng.</span>
      </p>
      <Button
        variant="outline"
        className="gap-2 rounded-xl"
        disabled={orderQuery.isFetching}
        onClick={() => void orderQuery.refetch()}
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        <span>Tải lại chi tiết đơn</span>
      </Button>
    </div>
  );
  const order = orderQuery.data;
  if (!order) {
    return (
      retry || (
        <p
          role="status"
          className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-sm text-muted-foreground"
        >
          <LoaderCircle
            aria-hidden="true"
            className="size-4 motion-safe:animate-spin"
          />
          <span>
            {orderQuery.fetchStatus === "paused"
              ? "Đang chờ kết nối mạng…"
              : "Đang tải chi tiết đơn hàng…"}
          </span>
        </p>
      )
    );
  }
  const item = order.items.find((item) => item.id === orderItemId);
  if (order.id !== orderId || !item) {
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          Không tìm thấy sản phẩm trong đơn hàng này. Hãy quay lại chi tiết đơn
          để chọn lại.
        </span>
      </p>
    );
  }
  if (item.returnStatus) {
    return (
      <p
        role="status"
        className="rounded-2xl border border-border/80 bg-background/60 p-4 text-sm text-muted-foreground"
      >
        Sản phẩm này đã có yêu cầu trả hàng. Hãy xem trạng thái tại chi tiết đơn
        hàng.
      </p>
    );
  }
  const eligibility = getReturnEligibility(order);
  if (eligibility.error) {
    return (
      retry || (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{eligibility.error}</span>
        </p>
      )
    );
  }

  const checking =
    !orderQuery.isFetchedAfterMount ||
    !orderQuery.isSuccess ||
    orderQuery.fetchStatus !== "idle";
  return (
    <>
      <section className="surface-elevated flex items-start gap-3.5 rounded-2xl border border-border/80 p-4 sm:p-5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"
        >
          <Package className="size-5" />
        </span>
        <div className="min-w-0 space-y-1">
          <h2 className="font-semibold text-foreground wrap-anywhere">
            {item.productName}
          </h2>
          <p className="text-xs text-muted-foreground wrap-anywhere sm:text-sm">
            Đơn #{orderId} · SKU {item.variantSku || "—"}
          </p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
            <Calendar aria-hidden="true" className="size-3 shrink-0" />
            <span>
              Hạn gửi yêu cầu{" "}
              {formatDateTime(new Date(eligibility.deadline).toISOString())}.
            </span>
          </p>
        </div>
      </section>
      {retry ||
        (checking && (
          <p
            role="status"
            className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-4 py-2.5 text-xs font-medium text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-3.5 motion-safe:animate-spin"
            />
            <span>
              {orderQuery.fetchStatus === "paused"
                ? "Đang chờ kết nối mạng…"
                : "Đang kiểm tra đơn hàng…"}
            </span>
          </p>
        ))}
      <ReturnRequestForm
        purchasedQuantity={item.quantity}
        checking={checking}
        sending={sending}
        submit={submit}
      />
    </>
  );
}

export function ReturnRequestPage() {
  const [params] = useSearchParams();
  const userId = useSession((state) => state.user?.id);
  const orderId = params.get("orderId") ?? undefined;
  const orderItemId = params.get("orderItemId") ?? undefined;
  const validSelection =
    isPositiveLongId(orderId) && isPositiveLongId(orderItemId);

  return (
    <PageTransition>
      <section className="min-w-0 max-w-3xl space-y-5">
        <title>Yêu cầu trả hàng</title>
        <Link
          to={validSelection ? `${ordersPath}/${orderId}` : ordersPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>
            {validSelection ? "Về chi tiết đơn hàng" : "Về danh sách đơn hàng"}
          </span>
        </Link>

        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
          >
            <Undo2 className="size-5" />
          </span>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Yêu cầu trả hàng
            </h1>
            <p className="text-sm text-muted-foreground">
              Điền thông tin lý do và ảnh minh chứng để cửa hàng xử lý nhanh
              chóng.
            </p>
          </div>
        </div>

        {!validSelection ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>Hãy chọn sản phẩm muốn trả từ chi tiết đơn hàng.</span>
          </p>
        ) : !userId ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>Vui lòng đăng nhập lại để gửi yêu cầu.</span>
          </p>
        ) : (
          <ReturnRequestContent
            key={`${userId}:${orderId}:${orderItemId}`}
            orderId={orderId}
            orderItemId={orderItemId}
          />
        )}
      </section>
    </PageTransition>
  );
}
