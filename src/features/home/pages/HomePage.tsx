import { Link } from "react-router";
import {
  useGetBrands,
  useGetCategories,
  useGetProducts,
} from "@/features/catalog/queries";
import { ProductGrid } from "@/features/catalog/components/ProductGrid";
import { ProductSort } from "@/shared/types/enums";
import { CategoryMenu } from "@/features/catalog/components/CategoryMenu";
import { BrandStrip } from "@/features/catalog/components/BrandStrip";
import { ArrowRight, ArrowRightLeft } from "lucide-react";
import { StaggerGroup, StaggerItem } from "@/shared/motion";
import { HeroShowcase } from "../components/HeroShowcase";

export function HomePage() {
  const categoryQuery = useGetCategories();
  const brandQuery = useGetBrands();
  const productsQuery = useGetProducts({
    page: 0,
    size: 8,
    sort: ProductSort.NEWEST,
  });

  const activeCategoryCount = categoryQuery.data?.length;
  const activeBrandCount = brandQuery.data?.length;

  return (
    <div className="space-y-8 lg:space-y-6">
      <section className="surface-elevated relative isolate overflow-hidden rounded-2xl border border-border/80 sm:rounded-3xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="tech-grid-bg pointer-events-none absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse at 82% 28%, rgb(103 232 249 / 0.14), transparent 48%), " +
              "radial-gradient(ellipse at 100% 100%, rgb(167 139 250 / 0.12), transparent 48%)",
          }}
        />

        <div className="grid items-center gap-6 px-5 py-6 sm:px-8 sm:py-7 lg:grid-cols-[1.25fr_1fr] lg:gap-8 lg:px-8 lg:py-6">
          <StaggerGroup
            inView={false}
            staggerChildren={0.06}
            className="max-w-2xl"
          >
            <StaggerItem>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
                />
                Electronics Store • Thiết bị chính hãng
              </p>
            </StaggerItem>

            <StaggerItem>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.35rem] lg:leading-[1.15]">
                Khám phá{" "}
                <span className="bg-gradient-to-r from-primary via-cyan-200 to-violet-300 bg-clip-text text-transparent">
                  thiết bị công nghệ
                </span>
              </h1>
            </StaggerItem>

            <StaggerItem>
              <p className="mt-2.5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Tìm thiết bị theo thương hiệu, xem thông số kỹ thuật chi tiết và
                so sánh trực quan các sản phẩm bạn đang cân nhắc.
              </p>
            </StaggerItem>

            <StaggerItem>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="btn-sheen group inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_8px_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)] transition-all duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  Xem tất cả sản phẩm
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>

                <Link
                  to="/compare"
                  className="surface-glass inline-flex min-h-10 items-center gap-2 rounded-xl border border-border/80 px-4 text-sm font-medium text-foreground transition-colors duration-200 hover:border-primary/40 hover:text-primary motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <ArrowRightLeft aria-hidden="true" className="size-4 text-primary" />
                  So sánh thông số
                </Link>
              </div>
            </StaggerItem>

            <StaggerItem>
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {activeCategoryCount !== undefined && (
                  <span>
                    <strong className="font-semibold tabular-nums text-foreground">
                      {activeCategoryCount}
                    </strong>{" "}
                    danh mục
                  </span>
                )}
                {activeCategoryCount !== undefined && activeBrandCount !== undefined && (
                  <span aria-hidden="true" className="text-border">•</span>
                )}
                {activeBrandCount !== undefined && (
                  <span>
                    <strong className="font-semibold tabular-nums text-foreground">
                      {activeBrandCount}
                    </strong>{" "}
                    thương hiệu
                  </span>
                )}
                {(activeCategoryCount !== undefined || activeBrandCount !== undefined) && (
                  <span aria-hidden="true" className="text-border">•</span>
                )}
                <span>Cấu hình minh bạch • So sánh trực quan</span>
              </p>
            </StaggerItem>
          </StaggerGroup>

          <HeroShowcase
            products={productsQuery.data?.items}
            isPending={productsQuery.isPending}
          />
        </div>
      </section>

      {categoryQuery.isError ? (
        <div role="alert">
          <p>Không tải được danh mục.</p>
          <button type="button" onClick={() => void categoryQuery.refetch()}>
            Thử lại
          </button>
        </div>
      ) : (
        <CategoryMenu categories={categoryQuery.data} />
      )}

      {brandQuery.isError ? (
        <div role="alert">
          <p>Không tải được thương hiệu.</p>
          <button type="button" onClick={() => void brandQuery.refetch()}>
            Thử lại
          </button>
        </div>
      ) : (
        <BrandStrip brands={brandQuery.data} />
      )}

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Sản phẩm mới</h2>
          <Link to="/products?sort=NEWEST" className="text-primary underline">
            Xem tất cả
          </Link>
        </div>

        {productsQuery.isPending ? (
          <p role="status" className="lg:min-h-64">Đang tải sản phẩm…</p>
        ) : productsQuery.isError ? (
          <div role="alert">
            <p>Không tải được sản phẩm.</p>
            <button type="button" onClick={() => void productsQuery.refetch()}>
              Thử lại
            </button>
          </div>
        ) : productsQuery.data.items.length === 0 ? (
          <p>Chưa có sản phẩm mới.</p>
        ) : (
          <ProductGrid products={productsQuery.data.items} />
        )}
      </section>
    </div>
  );
}
