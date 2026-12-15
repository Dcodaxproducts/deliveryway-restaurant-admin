import { beforeEach, describe, expect, it, vi } from "vitest";

import { httpClient } from "@/lib/axios";
import {
  createRestaurantPayoutRequest,
  getRestaurantPayoutRequests,
  getRestaurantPaymentManagement,
  getRestaurantWallet,
  normalizeRestaurantPaymentManagement,
} from "@/services/restaurant-payment-management";

vi.mock("@/lib/axios", () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockedHttpClient = vi.mocked(httpClient);

describe("restaurant payment management service", () => {
  beforeEach(() => {
    mockedHttpClient.get.mockReset();
    mockedHttpClient.post.mockReset();
    mockedHttpClient.patch.mockReset();
  });

  it("GET calls the restaurant payment management endpoint", async () => {
    mockedHttpClient.get.mockResolvedValueOnce({
      data: {
        restaurantId: "restaurant-1",
        activePlatformPaymentMethods: ["COD", "STRIPE"],
        configuredPaymentMethods: {
          allowedPaymentMethods: ["COD"],
          walletEnabled: false,
        },
      },
    });

    await getRestaurantPaymentManagement("restaurant-1");

    expect(mockedHttpClient.get).toHaveBeenCalledWith(
      "/payments/restaurants/restaurant-1/management",
    );
  });

  it("GET calls the restaurant wallet endpoint", async () => {
    mockedHttpClient.get.mockResolvedValueOnce({
      data: {
        wallet: {
          type: "RESTAURANT_WALLET",
          balance: "3781.14",
          ledgerBalance: "4059",
          totalOrderAmount: "6692.85",
          platformCollectedAmount: "4059",
          platformHeldAmount: "4059",
          grossCollectedAmount: "4059",
          restaurantTransactionFeeAmount: "160.05",
          restaurantTransactionFeesTaxIncluded: false,
          billingMonth: "2026-12",
          payoutPeriod: {
            from: "2026-12-01T00:00:00.000Z",
            to: "2026-12-08T00:00:00.000Z",
          },
          serviceFeeNetAmount: "99",
          serviceFeeAmount: "189.21",
          serviceFeeDeductedNetAmount: "39.75",
          serviceFeeDeductedAmount: "47.30",
          serviceFeeTaxIncluded: true,
          serviceFeeTaxRatePercentage: "19",
          previousPayoutAmount: "0",
          totalDeductionsAmount: "277.86",
          currentNetAmount: "3781.14",
          reconciliationDifferenceAmount: "0",
          availablePayoutBalance: "3781.14",
          payoutCycle: "WEEKLY",
          nextPayoutAt: "2026-09-15T08:00:00.000Z",
          automaticPayout: {
            enabled: true,
            provider: "STRIPE",
            status: "READY",
            reason: null,
          },
          activePlan: {
            subscriptionId: "subscription-1",
            id: "plan-1",
            name: "Growth",
            billingModel: "COMMISSION",
            commissionType: "PERCENTAGE",
            commissionPercentage: "10",
            commissionFixedAmount: "0",
            commissionCapAmount: null,
            vatPercentage: "19",
            payoutCycle: "WEEKLY",
          },
          currency: "EUR",
          customerWalletExposure: { accountCount: 4, totalBalance: 250 },
        },
      },
    });

    const result = await getRestaurantWallet("restaurant-1");

    expect(mockedHttpClient.get).toHaveBeenCalledWith(
      "/payments/restaurants/restaurant-1/wallet",
      {
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      },
    );
    expect(result).toMatchObject({
      type: "RESTAURANT_WALLET",
      balance: 3781.14,
      ledgerBalance: 4059,
      totalOrderAmount: 6692.85,
      platformCollectedAmount: 4059,
      platformHeldAmount: 4059,
      grossCollectedAmount: 4059,
      restaurantTransactionFeeAmount: 160.05,
      restaurantTransactionFeesTaxIncluded: false,
      billingMonth: "2026-12",
      billingPeriod: null,
      payoutPeriod: {
        from: "2026-12-01T00:00:00.000Z",
        to: "2026-12-08T00:00:00.000Z",
      },
      serviceFeeNetAmount: 99,
      serviceFeeAmount: 189.21,
      serviceFeeDeductedNetAmount: 39.75,
      serviceFeeDeductedAmount: 47.3,
      serviceFeeTaxIncluded: true,
      serviceFeeTaxRatePercentage: 19,
      previousPayoutAmount: 0,
      totalDeductionsAmount: 277.86,
      currentNetAmount: 3781.14,
      reconciliationDifferenceAmount: 0,
      availablePayoutBalance: 3781.14,
      payoutCycle: "WEEKLY",
      nextPayoutAt: "2026-09-15T08:00:00.000Z",
      automaticPayout: {
        enabled: true,
        provider: "STRIPE",
        status: "READY",
        reason: null,
      },
      activePlan: {
        subscriptionId: "subscription-1",
        id: "plan-1",
        name: "Growth",
        billingModel: "COMMISSION",
        commissionType: "PERCENTAGE",
        commissionPercentage: 10,
        commissionFixedAmount: 0,
        commissionCapAmount: null,
        vatPercentage: 19,
        payoutCycle: "WEEKLY",
      },
      currency: "EUR",
      customerWalletExposure: { accountCount: 4, totalBalance: 250 },
    });
  });

  it("keeps nullable wallet fields honest for an older API response", async () => {
    mockedHttpClient.get.mockResolvedValueOnce({
      data: {
        wallet: {
          balance: "25",
          monthlyFeeAmount: "10",
          monthlyFeeDueNextPayoutAmount: "12.50",
        },
      },
    });

    const result = await getRestaurantWallet("restaurant-1");

    expect(result).toMatchObject({
      availablePayoutBalance: 25,
      ledgerBalance: 25,
      currentPeriodNetContributionAmount: null,
      carryForwardAvailableAmount: null,
      configuredMonthlyFeeAmount: 10,
      monthlyFeeDueNextPayoutAmount: 12.5,
      payoutCycle: null,
      nextPayoutAt: null,
      automaticPayout: null,
      customerWalletExposure: null,
    });
  });

  it("prefers canonical deducted fees, preserves zero, and only uses the exact deprecated aliases", async () => {
    mockedHttpClient.get
      .mockResolvedValueOnce({
        data: {
          wallet: {
            serviceFeeAmount: "119",
            serviceFeeDeductedNetAmount: "0",
            serviceFeeDeductedAmount: "0",
            commissionLiabilityNetAmount: "10",
            commissionLiabilityAmount: "11.90",
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          wallet: {
            serviceFeeAmount: "119",
            commissionLiabilityNetAmount: "10",
            commissionLiabilityAmount: "11.90",
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          wallet: {
            serviceFeeNetAmount: "100",
            serviceFeeAmount: "119",
          },
        },
      });

    const canonicalZero = await getRestaurantWallet("restaurant-1");
    const safeLegacy = await getRestaurantWallet("restaurant-1");
    const missingDeductedFields = await getRestaurantWallet("restaurant-1");

    expect(canonicalZero).toMatchObject({
      serviceFeeDeductedNetAmount: 0,
      serviceFeeDeductedAmount: 0,
    });
    expect(safeLegacy).toMatchObject({
      serviceFeeDeductedNetAmount: 10,
      serviceFeeDeductedAmount: 11.9,
    });
    expect(missingDeductedFields).toMatchObject({
      serviceFeeNetAmount: 100,
      serviceFeeAmount: 119,
      serviceFeeDeductedNetAmount: null,
      serviceFeeDeductedAmount: null,
    });
  });

  it("GET calls the payout requests endpoint", async () => {
    mockedHttpClient.get.mockResolvedValueOnce({
      data: {
        requests: [
          {
            id: "request-1",
            amount: "5000",
            currency: "PKR",
            status: "REQUESTED",
            bankDetails: { bankName: "HBL" },
          },
        ],
      },
    });

    const result = await getRestaurantPayoutRequests("restaurant-1");

    expect(mockedHttpClient.get).toHaveBeenCalledWith(
      "/payments/restaurants/restaurant-1/payout-requests",
      { params: { page: 1, limit: 8 } },
    );
    expect(result.data).toEqual([
      expect.objectContaining({
        id: "request-1",
        amount: 5000,
        currency: "PKR",
        status: "REQUESTED",
        bankDetails: { bankName: "HBL" },
      }),
    ]);
  });

  it("POST creates a payout request", async () => {
    mockedHttpClient.post.mockResolvedValueOnce({ data: { success: true } });

    await createRestaurantPayoutRequest("restaurant-1", {
      amount: 5000,
      currency: "PKR",
      bankDetails: {
        bankName: "HBL",
        accountTitle: "Pizza House",
        accountNumber: "1234567890",
      },
      note: "Please transfer payout",
    });

    expect(mockedHttpClient.post).toHaveBeenCalledWith(
      "/payments/restaurants/restaurant-1/payout-requests",
      {
        amount: 5000,
        currency: "PKR",
        bankDetails: {
          bankName: "HBL",
          accountTitle: "Pizza House",
          accountNumber: "1234567890",
        },
        note: "Please transfer payout",
      },
    );
  });

  it("normalizes management summary from flexible backend fields", () => {
    const result = normalizeRestaurantPaymentManagement({
      data: {
        restaurantId: "restaurant-1",
        activePlatformPaymentMethods: ["COD", "STRIPE", "UNSUPPORTED"],
        configuredPaymentMethods: {
          allowedPaymentMethods: ["COD", "WALLET"],
          walletEnabled: true,
        },
        estimatedAvailableBalance: "1250.50",
        currency: "PKR",
        customerWalletExposure: {
          totalExposure: "300",
        },
        stripeAccount: {
          accountId: "acct_123",
          payoutsEnabled: true,
          lastTransfer: {
            id: "transfer-1",
          },
        },
        recentLedger: [
          {
            id: "payment-1",
            type: "CHARGE",
            status: "PAID",
            paymentMethod: "STRIPE",
            amount: "1250.50",
            currency: "PKR",
          },
        ],
      },
    });

    expect(result).toMatchObject({
      restaurantId: "restaurant-1",
      activePlatformPaymentMethods: ["COD", "STRIPE"],
      allowedPaymentMethods: ["COD", "WALLET"],
      customerPaymentMethods: ["COD", "WALLET"],
      walletEnabled: true,
      estimatedAvailableBalance: 1250.5,
      currency: "PKR",
      lastTransfer: {
        id: "transfer-1",
      },
      recentLedger: [
        {
          id: "payment-1",
          type: "CHARGE",
          status: "PAID",
          paymentMethod: "STRIPE",
          amount: 1250.5,
          currency: "PKR",
        },
      ],
    });
  });

  it("normalizes the nested restaurant payment management response", () => {
    const result = normalizeRestaurantPaymentManagement({
      data: {
        restaurantId: "restaurant-1",
        payments: {
          currency: "EUR",
          methods: {
            activePlatformMethods: [
              "COD",
              "CARD_ON_DELIVERY",
              "STRIPE",
              "PAYPAL",
              "JAZZCASH",
            ],
            restaurantMethods: {
              allowedPaymentMethods: ["COD", "PAYPAL", "WALLET"],
              customerPaymentMethods: ["COD", "PAYPAL"],
              walletEnabled: true,
              note: "Allow wallet",
            },
          },
          stripe: {
            accountId: "acct_123",
            payoutsEnabled: true,
            chargesEnabled: true,
            configured: true,
          },
          payouts: {
            provider: "stripe",
            enabled: true,
            lastTransfer: {
              id: "transfer-1",
            },
          },
          wallet: {
            type: "CUSTOMER_WALLET_EXPOSURE",
            accountCount: 4,
            totalBalance: 50,
          },
          summary: {
            transactionCount: 111,
            estimatedAvailableBalance: 42.39,
          },
        },
        transactions: [
          {
            id: "payment-1",
            paymentMethod: "COD",
            type: "CHARGE",
            status: "PENDING",
            amount: "21.39",
            currency: "EUR",
          },
        ],
      },
    });

    expect(result).toMatchObject({
      restaurantId: "restaurant-1",
      activePlatformPaymentMethods: [
        "COD",
        "CARD_ON_DELIVERY",
        "STRIPE",
        "PAYPAL",
        "JAZZCASH",
      ],
      allowedPaymentMethods: ["COD", "PAYPAL", "WALLET"],
      customerPaymentMethods: ["COD", "PAYPAL"],
      walletEnabled: true,
      paymentMethodsNote: "Allow wallet",
      estimatedAvailableBalance: 42.39,
      currency: "EUR",
      stripeAccount: {
        accountId: "acct_123",
        configured: true,
      },
      walletExposure: {
        accountCount: 4,
        totalBalance: 50,
      },
      lastTransfer: {
        id: "transfer-1",
      },
      recentLedger: [
        {
          id: "payment-1",
          paymentMethod: "COD",
          amount: 21.39,
          currency: "EUR",
        },
      ],
    });
  });
});
