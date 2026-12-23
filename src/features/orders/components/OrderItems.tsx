import { Package, Star, Undo2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { formatVND } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ID } from "@/shared/types/common";
import type { ReturnStatus } from "@/shared/types/enums";
import { useOrderItemProductLinks } from "../productLinks";
import type { OrderItemResponse } from "../types";

const itemActionClass =
  "inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-center text-sm font-semibold outline-none transition-[background-color,border-color,color,box-shadow,transform] duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-reduce:transition-none sm:flex-none";

const returnStatusLabels: Record<ReturnStatus, string> = {
  PENDING: "Yêu cầu trả hàng đang chờ xử lý",
  APPROVED: "Yêu cầu trả hàng đã được chấp nhận",
  REJECTED: "Yêu cầu trả hàng đã bị từ chối",
};

const returnStatusBadgeClasses: Record<ReturnStatus, string> = {
  PENDING: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  APPROVED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  REJECTED: "border-destructive/30 bg-destructive/10 text-destructive",
};

function ItemThumbnail({ url }: { url: string | null }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <span
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center rounded-xl border border-border/60 bg-background/60 text-muted-foreground"
      >
        <Package className="size-5" />
      </span>
    );
  }

  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-14 shrink-0 rounded-xl border border-border/60 bg-background/60 object-contain p-1.5"
    />
  );
}

export function OrderItems({
  items,
  reviewableItemIds,
  returnOrderId,
  productIdsByItemId,
}: {
  items: OrderItemResponse[];
  reviewableItemIds?: ReadonlySet<ID>;
  returnOrderId?: ID;
  productIdsByItemId?: ReadonlyMap<ID, ID>;
}) {
  const productLinks = useOrderItemProductLinks(items, productIdsByItemId);

  return (
    <section className="surface-elevated rounded-2xl border border-border/80 p-4 sm:p-5">
      <h2 className="font-semibold text-foreground">Sản phẩm đã đặt</h2>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Đơn hàng chưa có thông tin sản phẩm.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-border/60">
          {items.map((item) => {
            const productHref = productLinks.get(item.id);

            return (
              <li
                key={item.id}
                className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-3.5 gap-y-4 py-4 last:pb-0"
              >
                {productHref ? (
                  <Link
                    to={productHref}
                    aria-label={`Xem chi tiết ${item.productName}`}
                    className="block rounded-xl transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <ItemThumbnail key={item.thumbnailUrl} url={item.thumbnailUrl} />
                  </Link>
                ) : (
                  <ItemThumbnail key={item.thumbnailUrl} url={item.thumbnailUrl} />
                )}

                <div className="min-w-0 flex-1">
                  {productHref ? (
                    <Link
                      to={productHref}
                      className="inline-block font-medium text-foreground wrap-anywhere transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {item.productName}
                    </Link>
                  ) : (
                    <p className="font-medium text-foreground wrap-anywhere">
                      {item.productName}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground wrap-anywhere">
                    SKU {item.variantSku || "—"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                    {item.quantity} × {formatVND(item.unitPrice)}
                  </p>
                  <p className="mt-1 font-semibold text-primary tabular-nums">
                    {formatVND(item.subtotal)}
                  </p>
                  {item.returnStatus && (
                    <p
                      className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${returnStatusBadgeClasses[item.returnStatus]}`}
                    >
                      {returnStatusLabels[item.returnStatus]}
                    </p>
                  )}
                </div>
                {(reviewableItemIds?.has(item.id) ||
                  (returnOrderId && !item.returnStatus)) && (
                  <div className="col-span-2 flex flex-col gap-2 sm:col-span-1 sm:col-start-2 sm:flex-row sm:flex-wrap sm:gap-3">
                    {reviewableItemIds?.has(item.id) && (
                      <Link
                        className={cn(
                          itemActionClass,
                          "btn-sheen border-primary/20 bg-primary text-primary-foreground shadow-sm hover:border-primary/40 hover:bg-primary/90 hover:shadow-md",
                        )}
                        aria-label={`Đánh giá ${item.productName}`}
                        to={`/account/reviews?${new URLSearchParams({
                          tab: "pending",
                          orderItemId: item.id,
                        })}`}
                      >
                        <Star
                          aria-hidden="true"
                          className="size-4 shrink-0"
                          strokeWidth={1.75}
                        />
                        <span>Đánh giá</span>
                      </Link>
                    )}
                    {returnOrderId && !item.returnStatus && (
                      <Link
                        className={cn(
                          itemActionClass,
                          "border-border/80 bg-background/60 text-muted-foreground shadow-xs hover:border-primary/40 hover:bg-accent/50 hover:text-foreground hover:shadow-sm",
                        )}
                        aria-label={`Yêu cầu trả hàng cho ${item.productName}`}
                        to={`/account/returns/new?${new URLSearchParams({
                          orderId: returnOrderId,
                          orderItemId: item.id,
                        })}`}
                      >
                        <Undo2
                          aria-hidden="true"
                          className="size-4 shrink-0"
                          strokeWidth={1.75}
                        />
                        <span>Yêu cầu trả hàng</span>
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
