import type { QueryClient } from "@tanstack/react-query";

export const restaurantPaymentManagementKeys = {
  detail: (restaurantId?: string | null) =>
    ["restaurant-payment-management", restaurantId ?? ""] as const,
  wallet: (restaurantId?: string | null) =>
    ["restaurant-wallet", restaurantId ?? ""] as const,
  payoutRequestsPrefix: (restaurantId?: string | null) =>
    ["restaurant-payout-requests", restaurantId ?? ""] as const,
  payoutRequests: (restaurantId?: string | null, page = 1, limit = 8) =>
    [
      ...restaurantPaymentManagementKeys.payoutRequestsPrefix(restaurantId),
      page,
      limit,
    ] as const,
  payoutProviderRequests: (restaurantId?: string | null) =>
    ["restaurant-payout-provider-requests", restaurantId ?? ""] as const,
};

export const invalidateRestaurantPayoutRequestPages = (
  queryClient: Pick<QueryClient, "invalidateQueries">,
  restaurantId: string,
) =>
  queryClient.invalidateQueries({
    queryKey:
      restaurantPaymentManagementKeys.payoutRequestsPrefix(restaurantId),
  });
