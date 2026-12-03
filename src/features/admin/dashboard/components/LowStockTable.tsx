import { AlertTriangle, ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { DataTable, type DataTableColumn } from "../../components/DataTable";
import type { LowStockProduct } from "../types";

const columns: DataTableColumn<LowStockProduct, never>[] = [
  {
    id: "name",
    header: "Sản phẩm",
    align: "left",
    cell: (item) => (
      <span className="font-medium text-foreground">
        {item.productName ?? "—"}
      </span>
    ),
  },
  {
    id: "sku",
    header: "SKU",
    cell: (item) => (
      <span className="font-mono text-xs text-muted-foreground">
        {item.sku || "—"}
      </span>
    ),
  },
  {
    id: "quantity",
    header: "Tồn hiện tại",
    cell: (item) => {
      if (item.quantity == null) return "—";
      const pillClass =
        item.quantity === 0
          ? "border-rose-400/35 bg-rose-400/12 text-rose-300"
          : item.quantity <= 5
            ? "border-amber-400/35 bg-amber-400/12 text-amber-300"
            : "border-border/70 bg-background/60 text-foreground";
      return (
        <span
          className={`inline-flex min-w-8 items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${pillClass}`}
        >
          {item.quantity}
        </span>
      );
    },
  },
  {
    id: "inventory",
    header: "Thao tác",
    cell: (item) =>
      item.sku ? (
        <Link
          to={`/admin/inventory?${new URLSearchParams({
            keyword: item.sku,
            maxQuantity: "10",
          })}`}
          className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span>Xem kho theo SKU</span>
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      ) : (
        <span className="text-xs text-muted-foreground">Thiếu SKU</span>
      ),
  },
];

export function LowStockTable({ items }: { items: LowStockProduct[] }) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-300"
        >
          <AlertTriangle className="size-4" />
        </span>
        <h2 className="font-semibold text-foreground">
          Cảnh báo tồn kho hiện tại
        </h2>
        {items.length > 0 && (
          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300 tabular-nums">
            {items.length} biến thể
          </span>
        )}
      </div>

      <DataTable
        caption="Các biến thể có tồn thấp nhất"
        columns={columns}
        rows={items}
        rowKey={(item) =>
          item.productVariantId ?? item.sku ?? item.productName ?? "unknown"
        }
        emptyMessage="Không có cảnh báo tồn kho."
      />
    </section>
  );
}
