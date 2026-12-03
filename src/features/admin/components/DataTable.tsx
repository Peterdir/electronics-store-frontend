import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from "lucide-react";
import type { Key, ReactNode } from "react";

export interface DataTableColumn<T, TSort extends string> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortBy?: TSort;
  align?: "left" | "center" | "right";
}

const alignmentClasses = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const contentAlignmentClasses = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

interface DataTableProps<T, TSort extends string> {
  caption: string;
  columns: readonly DataTableColumn<T, TSort>[];
  rows: readonly T[];
  rowKey: (row: T) => Key;
  sortBy?: TSort;
  direction?: "asc" | "desc";
  onSort?: (sortBy: TSort) => void;
  emptyMessage?: string;
}

export function DataTable<T, TSort extends string>({
  caption,
  columns,
  rows,
  rowKey,
  sortBy,
  direction,
  onSort,
  emptyMessage = "Không có dữ liệu.",
}: DataTableProps<T, TSort>) {
  return (
    <div className="surface-elevated overflow-x-auto rounded-2xl border border-border/80 shadow-xl">
      <table className="w-full min-w-230 text-center text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-border/80 bg-background/65 text-xs tracking-wider text-muted-foreground uppercase">
          <tr>
            {columns.map((column) => {
              const isSorted = Boolean(column.sortBy && column.sortBy === sortBy);
              return (
                <th
                  key={column.id}
                  scope="col"
                  className={`px-4 py-3.5 font-semibold ${alignmentClasses[column.align ?? "center"]}`}
                  aria-sort={
                    column.sortBy && onSort
                      ? isSorted
                        ? direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                >
                  {column.sortBy && onSort ? (
                    <button
                      type="button"
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring ${
                        isSorted ? "text-primary" : ""
                      }`}
                      onClick={() => {
                        if (column.sortBy) onSort(column.sortBy);
                      }}
                      aria-label={`Sắp xếp ${column.header}, ${
                        isSorted && direction === "asc"
                          ? "giảm dần"
                          : "tăng dần"
                      }`}
                    >
                      <span>{column.header}</span>
                      {isSorted ? (
                        direction === "asc" ? (
                          <ArrowUp aria-hidden="true" className="size-3.5" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="size-3.5" />
                        )
                      ) : (
                        <ArrowUpDown
                          aria-hidden="true"
                          className="size-3.5 opacity-60"
                        />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-muted-foreground"
              >
                <div className="flex flex-col items-center gap-2">
                  <Inbox
                    aria-hidden="true"
                    className="size-8 text-muted-foreground/70"
                  />
                  <span>{emptyMessage}</span>
                </div>
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="align-middle transition-colors duration-150 hover:bg-primary/[0.045]"
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={`px-4 py-4 ${alignmentClasses[column.align ?? "center"]}`}
                  >
                    <div
                      className={`flex items-center ${contentAlignmentClasses[column.align ?? "center"]}`}
                    >
                      {column.cell(row)}
                    </div>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
