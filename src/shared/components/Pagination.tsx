import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

type PageItem = number | "ellipsis-left" | "ellipsis-right";

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push("ellipsis-left");
  for (let page = start; page <= end; page++) items.push(page);
  if (end < totalPages - 1) items.push("ellipsis-right");

  items.push(totalPages);
  return items;
}

export function Pagination({
  currentPage,
  totalPages,
  isFetching,
  onPageChange,
  ariaLabel = "Phân trang",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <div className="flex justify-center pt-2">
      <nav
        aria-label={ariaLabel}
        className="surface-elevated inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border/80 p-1.5"
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={currentPage <= 1 || isFetching}
          onClick={() => onPageChange(currentPage - 1)}
          className="gap-1 px-2.5 text-xs"
        >
          <ChevronLeft aria-hidden="true" className="size-3.5" />
          <span>Trang trước</span>
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item) =>
            typeof item !== "number" ? (
              <span
                key={item}
                aria-hidden="true"
                className="px-1.5 text-xs text-muted-foreground"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={isFetching}
                aria-current={item === currentPage ? "page" : undefined}
                aria-label={`Trang ${item}`}
                onClick={() => onPageChange(item)}
                className={`flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-medium tabular-nums transition-all duration-150 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 ${
                  item === currentPage
                    ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <span
          aria-current="page"
          className="px-2.5 text-xs font-medium tabular-nums text-muted-foreground sm:hidden"
        >
          Trang {currentPage} / {totalPages}
        </span>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={currentPage >= totalPages || isFetching}
          onClick={() => onPageChange(currentPage + 1)}
          className="gap-1 px-2.5 text-xs"
        >
          <span>Trang sau</span>
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </Button>
      </nav>
    </div>
  );
}
