import * as m from "motion/react-m";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import { OrderStatus } from "@/shared/types/enums";
import { orderStatusLabels } from "../orderStatus";

interface OrderStatusTabsProps {
  value: OrderStatus | undefined;
  onChange: (status: OrderStatus | undefined) => void;
}

export function OrderStatusTabs({ value, onChange }: OrderStatusTabsProps) {
  const options: Array<{ key: string; status: OrderStatus | undefined; label: string }> = [
    { key: "ALL", status: undefined, label: "Tất cả" },
    ...Object.values(OrderStatus).map((status) => ({
      key: status,
      status,
      label: orderStatusLabels[status],
    })),
  ];

  return (
    <div
      role="group"
      aria-label="Lọc trạng thái đơn hàng"
      className="flex gap-1.5 overflow-x-auto rounded-2xl border border-border/70 bg-card/60 p-1.5"
    >
      {options.map((option) => {
        const active = value === option.status;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.status)}
            className={`relative shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:text-sm ${
              active
                ? "text-primary"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {active && (
              <m.span
                layoutId="order-status-tab-indicator"
                transition={SPRING_SNAPPY}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl border border-primary/35 bg-primary/15 shadow-[inset_0_1px_0_var(--hairline-highlight)]"
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
