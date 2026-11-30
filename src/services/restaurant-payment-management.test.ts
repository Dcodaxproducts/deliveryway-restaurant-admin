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
          balance: "900",
          ledgerBalance: "900",
          currentPeriodNetContributionAmount: "650",
          carryForwardAvailableAmount: "119.10",
          totalOrderAmount: "1400",
          platformCollectedAmount: "900",
          grossCollectedAmount: "900",
          commissionLiabilityAmount: "90",
          restaurantTransactionFeeAmount: "20",
          vatPercentage: "19",
          vatAmount: "20.90",
          billingMonth: "2026-09",
          billingPeriod: {
            from: "2026-09-01T00:00:00.000Z",
            to: "2026-10-01T00:00:00.000Z",
          },
          monthlyFeeAmount: "159",
          configuredMonthlyFeeAmount: "159",
          monthlyFeeScheduledToDate: "79.50",
          monthlyFeeDeductedBefore: "39.75",
          monthlyFeeDeductedAmount: "39.75",
          monthlyFeeVatAmount: "7.55",
          monthlyFeeDeductedThisMonth: "79.50",
          monthlyFee: { dueNextPayoutAmount: "41.25" },
          monthlyFeeDueNextPayoutAmount: "39.75",
          monthlyFeeOutstandingAmount: "79.50",
          previousPayoutAmount: "0",
          totalDeductionsAmount: "130.90",
          availablePayoutBalance: "769.10",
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
          currency: "PKR",
          customerWalletExposure: { accountCount: 4, totalBalance: 250 },
        },
      },
    });

    const result = await getRestaurantWallet("restaurant-1");

    expect(mockedHttpClient.get).toHaveBeenCalledWith(
      "/payments/restaurants/restaurant-1/wallet",
    );
    expect(result).toMatchObject({
      type: "RESTAURANT_WALLET",
      balance: 900,
      ledgerBalance: 900,
      currentPeriodNetContributionAmount: 650,
      carryForwardAvailableAmount: 119.1,
      totalOrderAmount: 1400,
      platformCollectedAmount: 900,
      grossCollectedAmount: 900,
      commissionLiabilityAmount: 90,
      restaurantTransactionFeeAmount: 20,
      vatPercentage: 19,
      vatAmount: 20.9,
      billingMonth: "2026-09",
      billingPeriod: {
        from: "2026-09-01T00:00:00.000Z",
        to: "2026-10-01T00:00:00.000Z",
      },
      monthlyFeeAmount: 159,
      configuredMonthlyFeeAmount: 159,
      monthlyFeeScheduledToDate: 79.5,
      monthlyFeeDeductedBefore: 39.75,
      monthlyFeeDeductedAmount: 39.75,
      monthlyFeeVatAmount: 7.55,
      monthlyFeeDeductedThisMonth: 79.5,
      monthlyFeeDueNextPayoutAmount: 41.25,
      monthlyFeeOutstandingAmount: 79.5,
      previousPayoutAmount: 0,
      totalDeductionsAmount: 130.9,
      availablePayoutBalance: 769.1,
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
      currency: "PKR",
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
