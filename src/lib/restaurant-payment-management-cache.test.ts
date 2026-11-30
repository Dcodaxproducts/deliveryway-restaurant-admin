import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import {
  invalidateRestaurantPayoutRequestPages,
  restaurantPaymentManagementKeys,
} from "@/lib/restaurant-payment-management-cache";

describe("restaurant payout request cache", () => {
  it("invalidates every payout page for the mutated restaurant only", async () => {
    const queryClient = new QueryClient();
    const restaurantOnePageOne =
      restaurantPaymentManagementKeys.payoutRequests("restaurant-1", 1, 8);
    const restaurantOnePageTwo =
      restaurantPaymentManagementKeys.payoutRequests("restaurant-1", 2, 8);
    const restaurantTwoPageOne =
      restaurantPaymentManagementKeys.payoutRequests("restaurant-2", 1, 8);

    queryClient.setQueryData(restaurantOnePageOne, { page: 1 });
    queryClient.setQueryData(restaurantOnePageTwo, { page: 2 });
    queryClient.setQueryData(restaurantTwoPageOne, { page: 1 });

    await invalidateRestaurantPayoutRequestPages(queryClient, "restaurant-1");

    expect(queryClient.getQueryState(restaurantOnePageOne)?.isInvalidated).toBe(
      true,
    );
    expect(queryClient.getQueryState(restaurantOnePageTwo)?.isInvalidated).toBe(
      true,
    );
    expect(queryClient.getQueryState(restaurantTwoPageOne)?.isInvalidated).toBe(
      false,
    );
  });
});
