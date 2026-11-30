import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowRightLeft, ChevronDown, ImageOff, Plus, Trash2, X } from "lucide-react";
import * as m from "motion/react-m";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import type { ID } from "@/shared/types/common";
import { useCompare } from "../compare.store";
import { useGetProductDetails } from "../queries";

function CompareProductCard({ id, onRemove }: { id: ID; onRemove: () => void }) {
  const { data: product, isPending, isError, refetch } = useGetProductDetails(id);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const variant = product?.variants?.find((item) => item.status === "ACTIVE");
  const variantImage = [...(variant?.images ?? [])].sort(
    (a, b) => Number(b.isPrimary === true) - Number(a.isPrimary === true) || a.displayOrder - b.displayOrder,
  )[0]?.imageUrl;
  const imageUrl = variantImage || variant?.imageUrl || product?.images?.[0];
  const name = product?.name ?? `Sản phẩm #${id}`;

  return (
    <li className="group relative w-48 shrink-0 snap-start rounded-xl border border-border/80 bg-background/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-background xl:w-auto xl:min-w-0" aria-busy={isPending}>
      <Link
        to={`/products/${id}`}
        aria-label={`Xem chi tiết ${name}`}
        className="flex min-h-14 items-center gap-2.5 rounded-xl p-2 pr-8 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/60">
          {isPending ? (
            <div className="shimmer-skeleton size-full" />
          ) : imageUrl && failedImage !== imageUrl ? (
            <img src={imageUrl} alt={name} onError={() => setFailedImage(imageUrl)} className="size-full object-contain p-1 transition-transform duration-200 group-hover:scale-105" />
          ) : (
            <ImageOff aria-hidden="true" className="size-4 text-muted-foreground/60" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          {isPending ? (
            <>
              <span className="sr-only">Đang tải thông tin sản phẩm</span>
              <div className="shimmer-skeleton h-2.5 w-full rounded" />
              <div className="shimmer-skeleton h-2.5 w-2/3 rounded" />
            </>
          ) : (
            <>
              <p className="truncate text-xs font-medium leading-4 group-hover:text-primary" title={name}>{name}</p>
              {product && <p className="text-[11px] font-semibold tabular-nums text-primary">{formatVND(product.basePrice)}</p>}
            </>
          )}
        </div>
      </Link>

      {isError && (
        <button type="button" onClick={() => void refetch()} className="mb-1.5 ml-2 text-[11px] text-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
          Tải lại thông tin
        </button>
      )}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Bỏ ${name} khỏi danh sách so sánh`}
        title="Bỏ so sánh"
        className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </li>
  );
}

export function CompareTray({ onHeightChange }: { onHeightChange?: (height: number) => void }) {
  const ids = useCompare((state) => state.compareIds);
  const categoryName = useCompare((state) => state.categoryName);
  const remove = useCompare((state) => state.remove);
  const clear = useCompare((state) => state.clear);
  const [collapsed, setCollapsed] = useState(false);
  const trayRef = useRef<HTMLElement>(null);
  const contentId = useId();
  const canCompare = ids.length >= 2;
  const compareUrl = `/compare?ids=${ids.join(",")}`;

  useEffect(() => {
    const element = trayRef.current;
    if (!element || !onHeightChange) return;

    const observer = new ResizeObserver(() => {
      onHeightChange(element.getBoundingClientRect().height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [onHeightChange, ids.length]);

  if (ids.length === 0) return null;

  return (
    <m.section
      ref={trayRef}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      aria-label="Danh sách so sánh"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      <div className="surface-glass mx-auto max-w-[1400px] overflow-hidden rounded-2xl border border-border/80 shadow-[0_-12px_40px_-14px_rgb(0_0_0/0.75)]">
        <div className="flex min-h-10 items-center justify-between gap-2 px-3 py-1 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className={`flex h-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary transition-[width,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? "w-0 opacity-0 sm:w-7 sm:opacity-100" : "w-7 opacity-100"}`}>
              <ArrowRightLeft aria-hidden="true" className="size-3.5 shrink-0" />
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="shrink-0 text-xs font-semibold sm:text-sm">So sánh<span className="hidden sm:inline"> sản phẩm</span></h2>
              <span aria-label={`Đã chọn ${ids.length} trên tối đa 4 sản phẩm`} className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-primary">{ids.length}/4</span>
              {categoryName && <p className="hidden truncate text-xs text-muted-foreground sm:block">• {categoryName}</p>}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {canCompare && (
              <div
                inert={!collapsed}
                aria-hidden={!collapsed}
                className={`overflow-hidden transition-[max-width,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? "max-w-28 opacity-100" : "max-w-0 opacity-0"}`}
              >
                <Link to={compareUrl} className="btn-sheen inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  So sánh <ArrowRight aria-hidden="true" className="size-3" />
                </Link>
              </div>
            )}
            <button type="button" onClick={clear} aria-label="Xóa tất cả sản phẩm so sánh" title="Xóa tất cả" className="inline-flex min-h-8 min-w-8 items-center justify-center gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring">
              <Trash2 aria-hidden="true" className="size-3.5" />
              <span className="hidden sm:inline">Xóa tất cả</span>
            </button>
            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-expanded={!collapsed}
              aria-controls={contentId}
              aria-label={collapsed ? "Mở rộng danh sách so sánh" : "Thu gọn danh sách so sánh"}
              title={collapsed ? "Mở rộng" : "Thu gọn"}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? "-rotate-180" : "rotate-0"}`} />
            </button>
          </div>
        </div>

        <div
          id={contentId}
          inert={collapsed}
          aria-hidden={collapsed}
          className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className={`gap-3 border-t border-border/70 px-3 py-2 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-4 lg:flex lg:items-center ${collapsed ? "translate-y-2" : "translate-y-0"}`}>
              <ul aria-label="Sản phẩm đã chọn" className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto pb-1 xl:grid xl:grid-cols-4 xl:overflow-visible xl:pb-0">
                {ids.map((id) => <CompareProductCard key={id} id={id} onRemove={() => remove(id)} />)}
                {Array.from({ length: 4 - ids.length }, (_, index) => (
                  <li key={`empty-${index}`} aria-hidden="true" className={`${index === 0 ? "flex" : "hidden xl:flex"} min-h-14 w-40 shrink-0 snap-start items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/80 bg-muted/20 px-2 text-muted-foreground xl:w-auto xl:min-w-0`}>
                    <Plus className="size-3.5 text-muted-foreground/60" />
                    <span className="text-[11px]">Chọn thêm</span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between gap-2.5 border-t border-border/70 pt-2 lg:mt-0 lg:w-40 lg:shrink-0 lg:flex-col lg:gap-1.5 lg:border-t-0 lg:border-l lg:pl-3 lg:pt-0">
                <p role="status" className="text-[11px] leading-4 text-muted-foreground lg:text-center">
                  {canCompare ? `Đã chọn ${ids.length} sản phẩm` : "Chọn thêm 1 sản phẩm để so sánh"}
                </p>
                {canCompare ? (
                  <Link to={compareUrl} className="btn-sheen inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.3)] transition-all duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:w-full">
                    So sánh ngay <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                ) : (
                  <button type="button" disabled className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-muted px-3.5 text-xs font-medium text-muted-foreground lg:w-full">
                    So sánh ngay <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </m.section>
  );
}
