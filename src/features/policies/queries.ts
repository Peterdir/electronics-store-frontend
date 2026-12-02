import { useQuery } from "@tanstack/react-query";
import { qk } from "@/shared/api/queryKeys";
import { getPolicy } from "./api";

export function usePolicy(slug: string) {
  return useQuery({
    queryKey: [...qk.policies, slug],
    queryFn: ({ signal }) => getPolicy(slug, signal),
    enabled: Boolean(slug),
    retry: false,
  });
}
