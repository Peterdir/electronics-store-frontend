import type { BrandResponse } from "@/features/catalog/types";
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
      loadingText="Đang tải thương hiệu…"
      emptyText="Chưa có thương hiệu để hiển thị."
      tiles={activeBrands?.map((brand) => (
        <DiscoveryTile
          key={brand.id}
          name={brand.name}
          imageUrl={brand.logo}
          imageFit="contain"
          imageClassName="rounded-md bg-slate-100 p-2"
          to={`/products?brandId=${brand.id}`}
        />
      ))}
    />
  );
}
