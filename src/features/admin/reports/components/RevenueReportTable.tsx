import { Info } from "lucide-react";
import { formatVND } from "@/lib/format";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import type { RevenueReport, RevenueReportRow } from "../types";

const money = (value: number | null) =>
  value == null ? "—" : formatVND(value);

const columns: DataTableColumn<RevenueReportRow, never>[] = [
  { id: "date", header: "Ngày", cell: (row) => row.date },
  { id: "orders", header: "Số đơn", cell: (row) => row.totalOrders ?? "—" },
  {
    id: "gross",
    header: "Tiền hàng",
    cell: (row) => money(row.grossRevenue),
    align: "right",
  },
  {
    id: "discount",
    header: "Giảm giá",
    cell: (row) => money(row.discountAmount),
    align: "right",
  },
  {
    id: "shipping",
    header: "Phí vận chuyển",
    cell: (row) => money(row.shippingFee),
    align: "right",
  },
  {
    id: "net",
    header: "Doanh thu sau giảm giá, gồm phí vận chuyển",
    cell: (row) => money(row.netRevenue),
    align: "right",
  },
];

export function RevenueReportTable({ report }: { report: RevenueReport }) {
  const totals = [
    { label: "Tổng số đơn", value: report.totalOrders ?? "—", highlight: false },
    {
      label: "Tổng tiền hàng",
      value: money(report.totalGrossRevenue),
      highlight: false,
    },
    {
      label: "Tổng giảm giá",
      value: money(report.totalDiscountAmount),
      highlight: false,
    },
    {
      label: "Tổng phí vận chuyển",
      value: money(report.totalShippingFee),
      highlight: false,
    },
    {
      label: "Tổng doanh thu sau giảm giá, gồm phí vận chuyển",
      value: money(report.totalNetRevenue),
      highlight: true,
    },
  ];

  return (
    <div className="space-y-4">
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {totals.map((total) => (
          <div
            key={total.label}
            className={`surface-elevated relative overflow-hidden rounded-2xl border p-4 shadow-md sm:p-5 ${
              total.highlight ? "border-primary/35" : "border-border/80"
            }`}
          >
            {total.highlight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
              />
            )}
            <dt className="text-xs font-medium text-muted-foreground sm:text-sm">
              {total.label}
            </dt>
            <dd
              className={`mt-2 text-xl font-bold tracking-tight tabular-nums ${
                total.highlight ? "text-primary" : "text-foreground"
              }`}
            >
              {total.value}
            </dd>
          </div>
        ))}
      </dl>

      {report.totalOrders === 0 && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/60 p-3.5 text-sm text-muted-foreground"
        >
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            Không có đơn hàng phù hợp trong khoảng ngày này. Các dòng ngày có thể
            có giá trị 0.
          </span>
        </p>
      )}

      <DataTable
        caption={`Doanh thu từ ${report.startDate} đến ${report.endDate}`}
        columns={columns}
        rows={report.items}
        rowKey={(row) => row.date}
        emptyMessage="Không có dòng báo cáo."
      />
    </div>
  );
}
