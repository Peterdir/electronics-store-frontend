import {
  CheckCircle2,
  CircleMinus,
  CircleX,
  Clock3,
  Package,
  PackageOpen,
  RotateCcw,
  Truck,
} from "lucide-react";
import * as m from "motion/react-m";
import { formatDateTime } from "@/lib/format";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/shared/motion/presets";
import type { OrderStatus } from "@/shared/types/enums";
import { orderStatusLabels } from "../orderStatus";

interface OrderStatusTimelineProps {
  status: OrderStatus;
  cancelledAt?: string | null;
}

const steps = [
  { key: "PENDING", label: "Chờ xác nhận", icon: Clock3 },
  { key: "PROCESSING", label: "Đang xử lý", icon: Package },
  { key: "SHIPPED", label: "Đang giao", icon: Truck },
  { key: "DELIVERED", label: "Đã giao", icon: CheckCircle2 },
] as const;

const stepIndexByStatus: Record<OrderStatus, number> = {
  PENDING: 0,
  PROCESSING: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: 0,
  RETURN_REQUESTED: 3,
  RETURNED: 3,
  RETURN_REJECTED: 3,
};

const returnStripByStatus = {
  RETURN_REQUESTED: {
    icon: RotateCcw,
    className: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  },
  RETURNED: {
    icon: PackageOpen,
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  RETURN_REJECTED: {
    icon: CircleMinus,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
} as const;

export function OrderStatusTimeline({
  status,
  cancelledAt,
}: OrderStatusTimelineProps) {
  if (status === "CANCELLED") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        <span className="inline-flex items-center gap-2 font-medium">
          <CircleX aria-hidden="true" className="size-4 shrink-0" />
          <span>Đơn hàng đã bị hủy</span>
        </span>
        {cancelledAt && (
          <span className="text-xs text-destructive/90 tabular-nums">
            {formatDateTime(cancelledAt)}
          </span>
        )}
      </div>
    );
  }

  const activeIndex = stepIndexByStatus[status] ?? 0;
  const returnMeta =
    status in returnStripByStatus
      ? returnStripByStatus[status as keyof typeof returnStripByStatus]
      : null;

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-background/45 p-4">
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-4 right-[12.5%] left-[12.5%] h-0.5 rounded-full bg-border/80"
        >
          <m.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: activeIndex / 3 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            style={{ transformOrigin: "left" }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-primary"
          />
        </div>

        <ol className="relative grid grid-cols-4 gap-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const completed =
              index < activeIndex || (index === 3 && activeIndex === 3);
            const current = index === activeIndex && index < 3;

            return (
              <li
                key={step.key}
                className="flex flex-col items-center gap-2 text-center"
              >
                <m.span
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  transition={SPRING_SNAPPY}
                  className={`flex size-8 items-center justify-center rounded-full border transition-colors ${
                    completed
                      ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                      : current
                        ? "border-primary/60 bg-primary/15 text-primary shadow-[0_0_20px_-4px_color-mix(in_oklab,var(--primary)_70%,transparent)]"
                        : "border-border/80 bg-background/80 text-muted-foreground"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </m.span>

                <span
                  className={`text-[11px] leading-tight font-medium sm:text-xs ${
                    completed || current
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {returnMeta && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${returnMeta.className}`}
        >
          <returnMeta.icon aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{orderStatusLabels[status]}</span>
        </div>
      )}
    </div>
  );
}
