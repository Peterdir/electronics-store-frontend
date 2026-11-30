import { Award } from "lucide-react";
import type { BrandResponse } from "@/features/catalog/types";
import { StaggerItem } from "@/shared/motion";
import { ActiveStatus } from "@/shared/types/enums";
import { DiscoveryTile } from "./DiscoveryTile";
import { DiscoverySection } from "./DiscoverySection";

export function BrandStrip({ brands }: { brands: BrandResponse[] | undefined }) {
  const activeBrands = brands?.filter(
    (brand) => brand.status === ActiveStatus.ACTIVE,
  );

  return (
    <DiscoverySection
      title="Thương hiệu nổi bật"
      icon={<Award aria-hidden="true" className="size-4" />}
      count={activeBrands?.length}
      actionTo="/products"
      actionLabel="Khám phá"
      loadingText="Đang tải thương hiệu…"
      emptyText="Chưa có thương hiệu để hiển thị."
      tiles={activeBrands?.map((brand) => (
        <StaggerItem key={brand.id} distance={10} className="h-full">
          <DiscoveryTile
            name={brand.name}
            imageUrl={brand.logo}
            count={brand.totalProducts}
            imageFit="contain"
            imageClassName="rounded-md bg-slate-100/95 p-1.5"
            to={`/products?brandId=${brand.id}`}
          />
        </StaggerItem>
      ))}
    />
  );
}
