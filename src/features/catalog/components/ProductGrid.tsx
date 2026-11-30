import { StaggerGroup, StaggerItem } from "@/shared/motion";
import type { ProductResponse } from "../types";
import { ProductCard } from "./ProductCard";

export interface ProductGridProps {
  products: ProductResponse[];
  inView?: boolean;
}

export function ProductGrid({ products, inView = false }: ProductGridProps) {
  const gridKey = products.map((product) => product.id).join(",");

  return (
    <StaggerGroup
      key={gridKey}
      inView={inView}
      staggerChildren={0.035}
      className="grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
    >
      {products.map((product) => (
        <StaggerItem key={product.id} distance={12} className="h-full">
          <ProductCard product={product} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
