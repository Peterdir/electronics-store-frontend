import { LayoutGrid } from "lucide-react";
import type { CategoryResponse } from "@/features/catalog/types";
import { StaggerItem } from "@/shared/motion";
import { ActiveStatus } from "@/shared/types/enums";
import { DiscoveryTile } from "./DiscoveryTile";
import { DiscoverySection } from "./DiscoverySection";

export function CategoryMenu({
  categories,
}: {
  categories: CategoryResponse[] | undefined;
}) {
  const activeCategories = categories?.filter(
    (category) => category.status === ActiveStatus.ACTIVE,
  );

  return (
    <DiscoverySection
      title="Danh mục nổi bật"
      icon={<LayoutGrid aria-hidden="true" className="size-4" />}
      count={activeCategories?.length}
      actionTo="/products"
      actionLabel="Xem tất cả"
      loadingText="Đang tải danh mục…"
      emptyText="Chưa có danh mục để hiển thị."
      tiles={activeCategories?.map((category) => (
        <StaggerItem key={category.id} distance={10} className="h-full">
          <DiscoveryTile
            name={category.name}
            imageUrl={category.imageUrl}
            count={category.totalProducts}
            to={`/products?categoryId=${category.id}`}
          />
        </StaggerItem>
      ))}
    />
  );
}
