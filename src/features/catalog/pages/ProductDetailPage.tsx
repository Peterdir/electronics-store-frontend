import { ArrowLeft, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { WishlistToggleButton } from "@/features/wishlist";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { useCompare } from "../compare.store";
import { CompareToggleButton } from "../components/CompareToggleButton";
import { ProductGallery } from "../components/ProductGallery";
import { ProductPurchaseOptions } from "../components/ProductPurchaseOptions";
import { SpecTable } from "../components/SpecTable";
import { resolveProductBackLink, resolveProductCategory } from "../navigation";
import { useGetCategories, useGetProductDetails } from "../queries";
import { ProductReviews } from "@/features/reviews/components/ProductReviews";
import { useProductReviews } from "@/features/reviews/publicQueries";

export function ProductDetailPage() {
  const [selection, setSelection] = useState<{
    productId: string;
    variantId: string;
  } | null>(null);

  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const productId = id && /^[1-9]\d*$/.test(id) ? id : "";
  const detailQuery = useGetProductDetails(productId);
  const categoriesQuery = useGetCategories();
  const reviewsQuery = useProductReviews(productId, 0);
  const categoryName = detailQuery.data?.categoryName;
  const setCompareCategory = useCompare((state) => state.setCategory);

  const selectedVariantId =
    selection?.productId === productId ? selection.variantId : null;
  const requestedVariantId = new URLSearchParams(location.search ?? "").get(
    "variantId",
  );

  const backLink = resolveProductBackLink(
    location.state,
    categoryName,
    categoriesQuery.data,
  );

  useEffect(() => {
    if (detailQuery.isSuccess && categoryName) {
      setCompareCategory(categoryName);
    }
  }, [detailQuery.isSuccess, categoryName, setCompareCategory]);

  if (!productId) {
    return (
      <div className="surface-elevated rounded-2xl border border-border/80 p-6 text-sm">
        <p className="font-medium text-foreground">
          Đường dẫn sản phẩm không hợp lệ.
        </p>
        <Link
          to={backLink.to}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {backLink.label}
        </Link>
      </div>
    );
  }

  if (detailQuery.isPending) {
    return (
      <section className="space-y-6">
        <span role="status" className="sr-only">
          Đang tải sản phẩm…
        </span>
        <SkeletonBlock className="h-5 w-48" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-8">
          <div className="space-y-3">
            <SkeletonBlock className="aspect-square w-full rounded-2xl lg:max-h-[460px]" />
            <div className="flex gap-2">
              <SkeletonBlock className="size-15 rounded-xl" />
              <SkeletonBlock className="size-15 rounded-xl" />
              <SkeletonBlock className="size-15 rounded-xl" />
            </div>
          </div>
          <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6">
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-8 w-4/5" />
            <div className="flex gap-2">
              <SkeletonBlock className="h-10 w-28 rounded-lg" />
              <SkeletonBlock className="h-10 w-28 rounded-lg" />
            </div>
            <SkeletonBlock className="h-14 w-full rounded-xl" />
            <SkeletonBlock className="h-24 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <SkeletonBlock className="h-11 rounded-xl" />
              <SkeletonBlock className="h-11 rounded-xl" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (detailQuery.isError) {
    if (
      detailQuery.error instanceof ApiError &&
      detailQuery.error.status === 404
    ) {
      return (
        <div className="surface-elevated rounded-2xl border border-border/80 p-6 text-sm">
          <p className="font-medium text-foreground">
            Không tìm thấy sản phẩm.
          </p>
          <Link
            to={backLink.to}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            {backLink.label}
          </Link>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm"
      >
        <p>Không tải được sản phẩm.</p>
        <button
          type="button"
          onClick={() => void detailQuery.refetch()}
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const product = detailQuery.data;
  const averageRating = reviewsQuery.data?.averageRating ?? product.averageRating;
  const matchedCategory = resolveProductCategory(
    product.categoryName,
    categoriesQuery.data,
  );

  const variants = (product.variants ?? []).filter(
    (variant) => variant.status === "ACTIVE",
  );

  const effectiveVariantId = selectedVariantId ?? requestedVariantId;
  const selectedVariant =
    variants.find((variant) => variant.id === effectiveVariantId) ??
    variants.find((variant) => variant.stock > 0) ??
    variants[0];

  const variantImages = [...(selectedVariant?.images ?? [])]
    .sort(
      (a, b) =>
        Number(b.isPrimary === true) - Number(a.isPrimary === true) ||
        a.displayOrder - b.displayOrder,
    )
    .map((image) => image.imageUrl.trim())
    .filter((url) => url.length > 0);

  const fallbackImages = selectedVariant?.imageUrl
    ? [selectedVariant.imageUrl]
    : [];

  const galleryImages = [
    ...new Set(
      [
        ...(variantImages.length > 0 ? variantImages : fallbackImages),
        ...(product.images ?? []),
      ]
        .map((url) => url.trim())
        .filter((url) => url.length > 0),
    ),
  ];

  return (
    <PageTransition>
      <section className="space-y-6">
        <Link
          to={backLink.to}
          className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          {backLink.label}
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-8">
          <ProductGallery
            key={`${product.id}:${selectedVariant?.id ?? ""}`}
            images={galleryImages}
            name={product.name}
          />

          <div className="surface-elevated relative min-w-0 space-y-5 overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/40 via-primary/15 to-transparent"
            />

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex flex-wrap items-center gap-1 rounded-md border border-border/70 bg-background/70 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {product.brandName && <span>{product.brandName}</span>}
                  {product.brandName && product.categoryName && (
                    <span aria-hidden="true">·</span>
                  )}
                  {product.categoryName ? (
                    matchedCategory ? (
                      <Link
                        to={`/products?categoryId=${matchedCategory.id}`}
                        className="transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {product.categoryName}
                      </Link>
                    ) : (
                      <span>{product.categoryName}</span>
                    )
                  ) : (
                    !product.brandName && <span>Sản phẩm</span>
                  )}
                </p>

                {averageRating !== null && (
                  <p className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-background/70 px-2.5 py-0.5 text-xs font-medium tabular-nums text-foreground">
                    <Star
                      aria-hidden="true"
                      className="size-3.5 fill-amber-400 text-amber-400"
                    />
                    <span>
                      Đánh giá trung bình: {averageRating.toFixed(1)}/5
                    </span>
                  </p>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {product.name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <CompareToggleButton
                id={product.id}
                name={product.name}
                categoryName={product.categoryName}
              />
              <WishlistToggleButton
                productId={product.id}
                productName={product.name}
              />
            </div>

            <ProductPurchaseOptions
              key={product.id}
              product={product}
              selectedVariantId={selectedVariant?.id ?? null}
              onVariantChange={(variantId) =>
                setSelection({ productId: product.id, variantId })
              }
            />

            <div className="space-y-2 border-t border-border/70 pt-4">
              <h2 className="text-base font-semibold text-foreground">Mô tả</h2>
              <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">
                {product.description || "Chưa có mô tả."}
              </p>
            </div>
          </div>
        </div>

        <SpecTable specification={product.specification} />
        <ProductReviews key={product.id} productId={product.id} />
      </section>
    </PageTransition>
  );
}
