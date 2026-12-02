import { useQuery } from "@tanstack/react-query";
import { qk } from "@/shared/api/queryKeys";
import { isPositiveLongId } from "@/shared/types/common";
import { getProductReviews } from "./api";

export function useProductReviews(productId: string, page: number) {
  return useQuery({
    queryKey: [...qk.products, "reviews", productId, page],
    enabled: isPositiveLongId(productId),
    retry: false,
    queryFn: ({ signal }) => getProductReviews(productId, page, signal),
  });
}
