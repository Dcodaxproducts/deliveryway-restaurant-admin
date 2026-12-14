// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RestaurantWalletPayoutSection } from "./RestaurantWalletPayoutSection";

const payoutCalls: Array<{
  restaurantId?: string | null;
  page: number;
  limit: number;
}> = [];
let totalPages = 2;
const request = {
  id: "payout-1",
  amount: 100,
  currency: "EUR",
  status: "REQUESTED",
  bankDetails: { bankName: "Test Bank" },
};

vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: () => (key: string, values?: Record<string, unknown>) => {
    if (key === "requests.page")
      return `Page ${values?.page} of ${values?.total}`;
    if (key === "requests.previous") return "Previous";
    if (key === "requests.next") return "Next";
    return key;
  },
}));
vi.mock("@/lib/localized-message", () => ({
  getLocalizedMessage: (key: string) => key,
}));
vi.mock("@/hooks/useCurrency", () => ({
  useCurrency: () => ({
    formatMoney: (value: unknown, currency: string) =>
      `${value ?? 0} ${currency}`,
    resolveCurrency: (currency?: string) => currency || "EUR",
  }),
}));
vi.mock("@/hooks/useRestaurantPaymentManagement", () => ({
  useRestaurantWallet: () => ({
    data: {
      currency: "EUR",
      availablePayoutBalance: 3781.14,
      platformHeldAmount: 4059,
      currentNetAmount: 3781.14,
      reconciliationDifferenceAmount: 0,
      restaurantTransactionFeeAmount: 160.05,
      restaurantTransactionFeesTaxIncluded: false,
      totalDeductionsAmount: 277.86,
      serviceFeeAmount: 117.81,
      serviceFeeTaxIncluded: true,
      serviceFeeTaxRatePercentage: 19,
    },
    isLoading: false,
    isFetching: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useRestaurantPayoutRequests: (
    restaurantId: string | null | undefined,
    page: number,
    limit: number,
  ) => {
    payoutCalls.push({ restaurantId, page, limit });
    return {
      data: {
        data: page === 1 ? [request] : [],
        meta: { page, totalPages },
      },
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: vi.fn(),
    };
  },
  useRestaurantPayoutProviderRequests: () => ({
    data: { configurations: [] },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useCreateRestaurantPayoutRequest: () => ({
    isPending: false,
    mutate: vi.fn(),
  }),
}));

afterEach(cleanup);

describe("RestaurantWalletPayoutSection pagination", () => {
  beforeEach(() => {
    payoutCalls.length = 0;
    totalPages = 2;
  });

  it("prioritizes payout, next date and period net with details disclosed separately", () => {
    render(
      <RestaurantWalletPayoutSection
        restaurantId="restaurant-1"
        canRequestPayout
      />,
    );
    const summary = screen.getByRole("region", { name: "summaryLabel" });
    expect(summary.textContent).toContain("metrics.available");
    expect(summary.textContent).toContain("metrics.nextPayout");
    expect(summary.textContent).toContain("metrics.currentNet");
    expect(screen.getByText("details.title").closest("details")).toBeTruthy();
  });

  it("requests bounded pages and recovers from an empty out-of-range page", async () => {
    render(
      <RestaurantWalletPayoutSection
        restaurantId="restaurant-1"
        canRequestPayout
      />,
    );
    expect(
      screen.getByRole("navigation", { name: "Page 1 of 2" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => {
      expect(
        payoutCalls.some(
          (call) =>
            call.restaurantId === "restaurant-1" &&
            call.page === 2 &&
            call.limit === 8,
        ),
      ).toBe(true);
    });
    await waitFor(() => {
      expect(
        screen.getByRole("navigation", { name: "Page 1 of 2" }),
      ).toBeTruthy();
    });
  });

  it("shows the VAT-inclusive service fee and canonical restaurant-paid fees without legacy rows", () => {
    render(
      <RestaurantWalletPayoutSection
        restaurantId="restaurant-1"
        canRequestPayout
      />,
    );

    expect(
      screen.getByText("metrics.serviceFeeTaxIncludedAtRate"),
    ).toBeTruthy();
    expect(screen.getByText("117.81 EUR")).toBeTruthy();
    expect(screen.getByText("metrics.transactionFeesTaxExcluded")).toBeTruthy();
    expect(screen.getByText("160.05 EUR")).toBeTruthy();
    expect(screen.getByText("277.86 EUR")).toBeTruthy();
    expect(screen.getAllByText("3781.14 EUR")).toHaveLength(3);
    expect(screen.queryByText("metrics.commission")).toBeNull();
    expect(screen.queryByText("metrics.vat")).toBeNull();
    expect(screen.queryByText("metrics.dueNext")).toBeNull();
    expect(screen.queryByText("metrics.collectedFee")).toBeNull();
    expect(screen.queryByText("groups.nextPayoutFee")).toBeNull();
    expect(screen.getByText("reconciliation")).toBeTruthy();
  });

  it("keeps Previous and Next visible and disabled for a single page", () => {
    totalPages = 1;
    render(
      <RestaurantWalletPayoutSection
        restaurantId="restaurant-1"
        canRequestPayout
      />,
    );
    expect(
      screen.getByRole("navigation", { name: "Page 1 of 1" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Previous" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Next" }).hasAttribute("disabled"),
    ).toBe(true);
  });
});
