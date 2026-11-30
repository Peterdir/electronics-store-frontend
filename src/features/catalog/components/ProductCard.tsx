import type { ProductResponse } from "../types";
import { formatVND } from "@/lib/format";
import { useState } from "react";
import { Link } from "react-router";
import { CompareToggleButton } from "./CompareToggleButton";
import { WishlistToggleButton } from "@/features/wishlist";

interface ProductCardProps {
  product: ProductResponse;
}

export function ProductCard({ product }: ProductCardProps) {
    const [imageFailed, setImageFailed] = useState(false);
    const imageUrl = product.primaryImageUrl;
    const detailUrl = `/products/${product.id}`;

    return (
        <article className="product-card flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition-colors duration-150 hover:border-primary/50 focus-within:border-primary/60">
            <div className="aspect-[4/3] w-full overflow-hidden bg-muted/70">
                <Link
                    to={detailUrl}
                    aria-label={`Xem chi tiết ${product.name}`}
                    className="block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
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
                    <div className="flex h-full items-center justify-center bg-muted text-xs text-muted-foreground">
                        Chưa có ảnh
                    </div>
                )}
                </Link>
            </div>

            <div className="flex flex-1 flex-col items-start gap-1.5 p-3">
                <p className="text-[11px] font-medium text-muted-foreground">
                    {product.brandName ?? product.categoryName}
                </p>

                <Link to={detailUrl} className="line-clamp-2 min-h-10 wrap-anywhere text-sm font-medium leading-5 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">
                    {product.name}
                </Link>

                <p className="mt-auto pt-1 text-base font-semibold tabular-nums text-primary">
                    {formatVND(product.basePrice)}
                </p>

                <div className="mt-1 flex w-full flex-wrap items-center gap-1.5">
                    <CompareToggleButton compact id={product.id} name={product.name} categoryName={product.categoryName} />
                    <WishlistToggleButton compact productId={product.id} productName={product.name} />
                </div>
            </div>
        </article>
    )
}
