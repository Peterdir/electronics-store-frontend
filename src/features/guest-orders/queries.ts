import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { qk } from "@/shared/api/queryKeys";
import {
  cancelGuestOrder,
  exchangeGuestOrderLink,
  getGuestOrder,
  logoutGuestOrder,
  payGuestOrder,
  requestGuestOrderLink,
} from "./api";
import { useMounted } from "./utils";

export const guestOrderDetailKey = (orderId: string) =>
  [...qk.guestOrders, "detail", orderId] as const;

export function useRequestGuestOrderLink() {
  return useMutation({
    mutationFn: requestGuestOrderLink,
    retry: false,
    networkMode: "always",
  });
}

export function useExchangeGuestOrderLink() {
  return useMutation({
    mutationFn: exchangeGuestOrderLink,
    retry: false,
    networkMode: "always",
    gcTime: 0,
  });
}

export function useGuestOrderDetail(orderId: string) {
  return useQuery({
    queryKey: guestOrderDetailKey(orderId),
    queryFn: ({ signal }) => getGuestOrder(orderId, signal),
    retry: false,
    gcTime: 0,
    refetchInterval: (query) => (query.state.error ? false : 30_000),
  });
}

export function useCancelGuestOrder(orderId: string) {
  const client = useQueryClient();
  const mounted = useMounted();
  const queryKey = guestOrderDetailKey(orderId);

  return useMutation({
    mutationFn: (reason: string) => cancelGuestOrder(orderId, reason),
    retry: false,
    networkMode: "always",
    gcTime: 0,
    onSuccess: async (order) => {
      if (!mounted.current) return;

      // Prevent an older polling response from replacing the cancellation result.
      await client.cancelQueries({ queryKey, exact: true });
      if (mounted.current) client.setQueryData(queryKey, order);
    },
  });
}

export function usePayGuestOrder(orderId: string) {
  return useMutation({
    mutationFn: () => payGuestOrder(orderId),
    retry: false,
    networkMode: "always",
  });
}

export function useLogoutGuestOrder(orderId: string) {
  const client = useQueryClient();
  const queryKey = guestOrderDetailKey(orderId);

  return useMutation({
    mutationFn: () => logoutGuestOrder(orderId),
    retry: false,
    networkMode: "always",
    onSuccess: async () => {
      await client.cancelQueries({ queryKey, exact: true });
      client.removeQueries({ queryKey, exact: true });
    },
  });
}
