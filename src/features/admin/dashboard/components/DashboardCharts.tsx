import { BarChart3, PieChart, Table2, TrendingUp } from "lucide-react";
import { useId } from "react";
import { orderStatusLabels, orderStatusTones } from "@/features/orders/orderStatus";
import { formatVND } from "@/lib/format";
import type { OrderStatusStat, RevenueChartPoint } from "../types";

interface DailyChartProps {
  points: RevenueChartPoint[];
  metric: "revenue" | "orderCount";
  title: string;
  unit: string;
}

const statusBarColors: Record<string, string> = {
  pending: "bg-amber-400",
  active: "bg-sky-400",
  success: "bg-emerald-400",
  danger: "bg-rose-400",
  returned: "bg-violet-400",
  neutral: "bg-primary",
};

function DailyChart({ points, metric, title, unit }: DailyChartProps) {
  const titleId = useId();
  const gradientId = useId();
  const width = Math.max(640, points.length * 14);
  const hasNegative = points.some((point) => (point[metric] ?? 0) < 0);
  const baseline = hasNegative ? 106 : 176;
  const plotHeight = hasNegative ? 70 : 140;
  const maximum = Math.max(
    1,
    ...points.map((point) => Math.abs(point[metric] ?? 0)),
  );
  const step = (width - 80) / Math.max(1, points.length);
  const labelEvery = Math.max(1, Math.ceil(points.length / 7));
  const display = (value: number) =>
    metric === "revenue" ? formatVND(value) : `${value} đơn`;
  const Icon = metric === "revenue" ? TrendingUp : BarChart3;

  return (
    <section className="surface-elevated min-w-0 space-y-4 rounded-2xl border border-border/80 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`flex size-9 items-center justify-center rounded-xl border ${
              metric === "revenue"
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-violet-400/30 bg-violet-400/10 text-violet-300"
            }`}
          >
            <Icon className="size-4" />
          </span>
          <h2 id={titleId} className="font-semibold text-foreground">
            {title} ({unit})
          </h2>
        </div>

        <span className="rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {unit}
        </span>
      </div>

      {points.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/70 bg-background/40 p-6 text-center text-sm text-muted-foreground">
          Không có dữ liệu theo ngày.
        </p>
      ) : (
        <div
          className="overflow-x-auto rounded-xl border border-border/60 bg-background/40 p-2"
          tabIndex={0}
          role="region"
          aria-label={`${title}, cuộn ngang để xem các ngày`}
        >
          <svg
            width={width}
            height={220}
            role="img"
            aria-labelledby={titleId}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={metric === "revenue" ? "#67e8f9" : "#a78bfa"}
                />
                <stop
                  offset="100%"
                  stopColor={metric === "revenue" ? "#0891b2" : "#6366f1"}
                />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75, 1].map((ratio) => (
              <line
                key={ratio}
                x1={40}
                y1={baseline - plotHeight * ratio}
                x2={width - 40}
                y2={baseline - plotHeight * ratio}
                stroke="currentColor"
                strokeDasharray="3 4"
                opacity={0.12}
              />
            ))}

            <line
              x1={40}
              y1={baseline}
              x2={width - 40}
              y2={baseline}
              stroke="currentColor"
              opacity={0.3}
            />

            {points.map((point, index) => {
              const value = point[metric];
              const height =
                value == null ? 0 : (Math.abs(value) / maximum) * plotHeight;
              const x = 40 + index * step;

              return (
                <g key={point.date}>
                  <title>
                    {`${point.date}: ${
                      value == null ? "Chưa có số liệu" : display(value)
                    }`}
                  </title>
                  <rect
                    x={x + step * 0.15}
                    y={
                      value != null && value < 0 ? baseline : baseline - height
                    }
                    width={Math.max(1, step * 0.7)}
                    height={height}
                    rx={4}
                    fill={`url(#${gradientId})`}
                    className="transition-opacity duration-150 hover:opacity-80"
                  />
                  {(index % labelEvery === 0 || index === points.length - 1) && (
                    <text
                      x={x + step / 2}
                      y={202}
                      textAnchor="middle"
                      fontSize={11}
                      fill="currentColor"
                      opacity={0.7}
                    >
                      {point.date.slice(5)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}

export function DashboardCharts({
  points,
  distribution,
}: {
  points: RevenueChartPoint[];
  distribution: OrderStatusStat[];
}) {
  const maximumCount = Math.max(
    1,
    ...distribution.map((item) => item.count ?? 0),
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-2">
        <DailyChart
          points={points}
          metric="revenue"
          title="Doanh thu theo ngày"
          unit="VND"
        />
        <DailyChart
          points={points}
          metric="orderCount"
          title="Đơn hàng theo ngày"
          unit="đơn"
        />
      </div>

      <section className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-5 shadow-lg">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"
          >
            <PieChart className="size-4" />
          </span>
          <h2 className="font-semibold text-foreground">
            Phân bố trạng thái đơn (đơn)
          </h2>
        </div>

        {distribution.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Không có đơn hàng trong khoảng này.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {distribution.map((item) => {
              const tone = orderStatusTones[item.status] ?? "neutral";
              const barColor = statusBarColors[tone] ?? "bg-primary";

              return (
                <li
                  key={item.status}
                  className="space-y-2 rounded-xl border border-border/60 bg-background/45 p-3.5"
                >
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="font-medium text-foreground">
                      {orderStatusLabels[item.status] ?? item.status}
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {item.count == null ? "—" : `${item.count} đơn`}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
                      style={{
                        width: `${((item.count ?? 0) / maximumCount) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <details className="surface-elevated rounded-2xl border border-border/80 p-4 shadow-md sm:p-5">
        <summary className="inline-flex cursor-pointer items-center gap-2 font-medium text-foreground">
          <Table2 aria-hidden="true" className="size-4 text-primary" />
          <span>Xem bảng số liệu theo ngày ({points.length} ngày)</span>
        </summary>
        <div className="mt-4 max-h-96 overflow-auto rounded-xl border border-border/70 bg-background/40">
          <table className="w-full min-w-100 text-sm">
            <caption className="sr-only">
              Số liệu chính xác dùng cho hai biểu đồ theo ngày
            </caption>
            <thead className="border-b border-border/70 bg-background/60 text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="p-3 text-left">
                  Ngày
                </th>
                <th scope="col" className="p-3 text-right">
                  Doanh thu (VND)
                </th>
                <th scope="col" className="p-3 text-right">
                  Số đơn
                </th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr
                  key={point.date}
                  className="border-b border-border/60 last:border-b-0 hover:bg-primary/[0.04]"
                >
                  <th scope="row" className="p-3 text-left font-normal">
                    {point.date}
                  </th>
                  <td className="p-3 text-right tabular-nums">
                    {point.revenue == null ? "—" : formatVND(point.revenue)}
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {point.orderCount ?? "—"}
                  </td>
                </tr>
              ))}
              {points.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-3 text-muted-foreground">
                    Không có dữ liệu.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
