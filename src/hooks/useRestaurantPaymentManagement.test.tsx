// @vitest-environment jsdom

import { cleanup, renderHook, waitFor } from "@testing-library/react";
import {
  focusManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRestaurantWallet } from "@/hooks/useRestaurantPaymentManagement";

const serviceMocks = vi.hoisted(() => ({
  getRestaurantWallet: vi.fn(),
}));

vi.mock("@/services/restaurant-payment-management", () => ({
  getRestaurantWallet: serviceMocks.getRestaurantWallet,
}));

const walletSnapshot = (
  serviceFeeDeductedAmount: number,
  totalDeductionsAmount: number,
  currentNetAmount: number,
) => ({
  currency: "EUR",
  serviceFeeDeductedAmount,
  totalDeductionsAmount,
  currentNetAmount,
});

describe("useRestaurantWallet", () => {
  let queryClient: QueryClient;
  let wrapper: ({ children }: { children: ReactNode }) => ReactNode;

  beforeEach(() => {
    serviceMocks.getRestaurantWallet.mockReset();
    focusManager.setFocused(true);
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 30_000,
          refetchOnWindowFocus: false,
        },
      },
    });
    wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  });

  afterEach(() => {
    cleanup();
    queryClient.clear();
    focusManager.setFocused(undefined);
  });

  it("atomically replaces stale payout totals with the latest API snapshot on refresh", async () => {
    serviceMocks.getRestaurantWallet
      .mockResolvedValueOnce(walletSnapshot(15.52, 19.2, 72.6))
      .mockResolvedValueOnce(walletSnapshot(15.48, 19.16, 72.64));

    const { result } = renderHook(
      () => useRestaurantWallet("restaurant-1"),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(walletSnapshot(15.52, 19.2, 72.6));
    });

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.data).toEqual(walletSnapshot(15.48, 19.16, 72.64));
    });
    expect(result.current.data).not.toMatchObject({
      serviceFeeDeductedAmount: 15.52,
      totalDeductionsAmount: 19.2,
      currentNetAmount: 72.6,
    });
  });

  it("refetches on focus even inside the global freshness window", async () => {
    serviceMocks.getRestaurantWallet
      .mockResolvedValueOnce(walletSnapshot(15.52, 19.2, 72.6))
      .mockResolvedValueOnce(walletSnapshot(15.48, 19.16, 72.64));

    const { result } = renderHook(
      () => useRestaurantWallet("restaurant-1"),
      { wrapper },
    );

    await waitFor(() => expect(serviceMocks.getRestaurantWallet).toHaveBeenCalledTimes(1));
    focusManager.setFocused(false);
    focusManager.setFocused(true);

    await waitFor(() => {
      expect(serviceMocks.getRestaurantWallet).toHaveBeenCalledTimes(2);
      expect(result.current.data).toEqual(walletSnapshot(15.48, 19.16, 72.64));
    });
  });

  it("uses restaurant-scoped keys and never carries one restaurant snapshot into another", async () => {
    serviceMocks.getRestaurantWallet.mockImplementation(async (restaurantId) =>
      restaurantId === "restaurant-1"
        ? walletSnapshot(15.52, 19.2, 72.6)
        : walletSnapshot(8.33, 10.01, 41.99),
    );

    const { result, rerender } = renderHook(
      ({ restaurantId }) => useRestaurantWallet(restaurantId),
      { initialProps: { restaurantId: "restaurant-1" }, wrapper },
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(walletSnapshot(15.52, 19.2, 72.6));
    });

    rerender({ restaurantId: "restaurant-2" });
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.data).toEqual(walletSnapshot(8.33, 10.01, 41.99));
    });
    expect(serviceMocks.getRestaurantWallet).toHaveBeenLastCalledWith(
      "restaurant-2",
    );
  });
});
