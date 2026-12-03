import { ImageOff } from "lucide-react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import type { WishlistItemResponse } from "../types";
import { WishlistToggleButton } from "./WishlistToggleButton";

export function WishlistCard({ item }: { item: WishlistItemResponse }) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const detailUrl = `/products/${item.productId}`;
  const canChooseVariant = item.productStatus === "ACTIVE" && item.inStock;

  const statusMeta =
    item.productStatus !== "ACTIVE"
      ? {
          label: "Sản phẩm hiện không mở bán",
          dotClass: "bg-muted-foreground",
          textClass: "text-muted-foreground",
        }
      : item.inStock
        ? {
            label: "Còn hàng",
            dotClass: "bg-emerald-400",
            textClass: "text-emerald-400",
          }
        : {
            label: "Hết hàng",
            dotClass: "bg-amber-400",
            textClass: "text-amber-400",
          };

  return (
    <m.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className="group surface-elevated flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 transition-colors hover:border-primary/40"
    >
      <Link
        to={detailUrl}
        aria-label={`Xem chi tiết ${item.productName}`}
        className="flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-border/60 bg-background/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {item.primaryImageUrl && item.primaryImageUrl !== failedImageUrl ? (
          <img
            src={item.primaryImageUrl}
            alt={item.productName}
            loading="lazy"
            onError={() => setFailedImageUrl(item.primaryImageUrl)}
            className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
            <ImageOff aria-hidden="true" className="size-8" />
            <span>Chưa có ảnh</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h2 className="line-clamp-2 wrap-anywhere text-sm font-semibold leading-5 text-foreground"><Link to={detailUrl} className="transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">{item.productName}</Link></h2>

        <p className="text-lg font-bold tabular-nums text-primary">
          {formatVND(item.price)}
        </p>

        <p className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}>
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`}
          />
          <span>{statusMeta.label}</span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          {canChooseVariant ? (
            <Link
              to={detailUrl}
              className="btn-sheen inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Chọn phiên bản
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="min-h-10 flex-1 rounded-xl border border-border/60 bg-muted/60 px-3 text-sm font-medium text-muted-foreground opacity-70"
            >
              Chọn phiên bản
            </button>
          )}
          <WishlistToggleButton
            productId={item.productId}
            productName={item.productName}
          />
        </div>
      </div>
    </m.article>
  );
}
