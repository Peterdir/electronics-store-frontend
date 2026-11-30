import type { CategoryResponse } from "@/features/catalog/types";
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
      loadingText="Đang tải danh mục…"
      emptyText="Chưa có danh mục để hiển thị."
      tiles={activeCategories?.map((category) => (
        <DiscoveryTile
          key={category.id}
          name={category.name}
          imageUrl={category.imageUrl}
          to={`/products?categoryId=${category.id}`}
        />
      ))}
    />
  );
}
