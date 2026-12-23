import { ImageOff, Star } from "lucide-react";
import type { ProductResponse } from "../types";
import { formatVND } from "@/lib/format";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { SpotlightCard } from "@/shared/motion";
import { buildProductListReturnState } from "../navigation";
import { CompareToggleButton } from "./CompareToggleButton";
import { WishlistToggleButton } from "@/features/wishlist";

interface ProductCardProps {
  product: ProductResponse;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const location = useLocation();
  const imageUrl = product.primaryImageUrl;
  const detailUrl = `/products/${product.id}`;
  const detailState = buildProductListReturnState(
    location.pathname,
    location.search,
    product.categoryName,
  );
  const rating = product.averageRating;

  return (
    <SpotlightCard
      as="article"
      className="product-card group flex h-full min-w-0 flex-col rounded-2xl border border-border/80 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 focus-within:border-primary/60"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-muted/50 to-muted/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 60%, rgb(103 232 249 / 0.12), transparent 72%)",
          }}
        />

        {rating != null && rating > 0 && (
          <span className="surface-glass pointer-events-none absolute top-2 right-2 z-10 inline-flex items-center gap-1 rounded-md border border-border/70 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-foreground">
            <Star
              aria-hidden="true"
              className="size-3 fill-amber-400 text-amber-400"
            />
            {rating.toFixed(1)}
          </span>
        )}

        <Link
          to={detailUrl}
          state={detailState}
          aria-label={`Xem chi tiết ${product.name}`}
          className="relative block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {imageUrl && !imageFailed ? (
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="product-card-image h-full w-full object-contain p-2.5"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1 bg-muted/70 text-xs text-muted-foreground">
              <ImageOff aria-hidden="true" className="size-5 opacity-60" />
              <span>Chưa có ảnh</span>
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-start gap-1.5 p-3">
        <p className="text-[11px] font-medium text-muted-foreground">
          {product.brandName ?? product.categoryName}
        </p>

        <Link
          to={detailUrl}
          state={detailState}
          className="line-clamp-2 min-h-10 wrap-anywhere text-sm font-medium leading-5 text-foreground transition-colors group-hover:text-primary/95 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          {product.name}
        </Link>

        <p className="mt-auto pt-1 text-base font-bold tabular-nums text-primary">
          {formatVND(product.basePrice)}
        </p>

        <div className="mt-1 flex w-full flex-wrap items-center gap-1.5">
          <CompareToggleButton
            compact
            id={product.id}
            name={product.name}
            categoryName={product.categoryName}
          />
          <WishlistToggleButton
            compact
            productId={product.id}
            productName={product.name}
          />
        </div>
      </div>
    </SpotlightCard>
  );
}
