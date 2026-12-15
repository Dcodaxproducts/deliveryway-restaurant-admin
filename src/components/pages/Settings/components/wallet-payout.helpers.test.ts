import { describe, expect, it } from "vitest";

import type { RestaurantWallet } from "@/services/restaurant-payment-management";
import {
  getApprovedPayoutProviders,
  getCarryForwardAmount,
  getCurrentPeriodNetContribution,
  getDirectCollectedAmount,
  getWalletReconciliation,
  hasCompleteWalletReconciliation,
} from "./wallet-payout.helpers";

const wallet = (
  overrides: Partial<RestaurantWallet> = {},
): RestaurantWallet => ({
  type: "RESTAURANT_WALLET",
  balance: 800,
  ledgerBalance: 900,
  currentPeriodNetContributionAmount: null,
  carryForwardAvailableAmount: null,
  totalOrderAmount: 1_500,
  platformCollectedAmount: 1_000,
  platformHeldAmount: 1_000,
  grossCollectedAmount: 1_000,
  commissionLiabilityAmount: 100,
  commissionLiabilityNetAmount: 84.03,
  commissionTaxIncluded: true,
  restaurantTransactionFeeAmount: 20,
  restaurantTransactionFeeNetAmount: 16.81,
  restaurantTransactionFeesTaxIncluded: true,
  vatPercentage: 19,
  vatAmount: 22.8,
  billingMonth: "2026-11",
  billingPeriod: null,
  payoutPeriod: null,
  monthlyFeeAmount: 159,
  configuredMonthlyFeeAmount: 159,
  monthlyFeeScheduledToDate: 80,
  monthlyFeeDeductedBefore: 0,
  monthlyFeeDeductedAmount: 40,
  monthlyFeeVatAmount: 0,
  monthlyFeeDeductedThisMonth: 40,
  monthlyFeeDueNextPayoutAmount: 40,
  monthlyFeeOutstandingAmount: 79,
  serviceFeeNetAmount: 99,
  serviceFeeAmount: 117.81,
  serviceFeeDeductedNetAmount: 99,
  serviceFeeDeductedAmount: 117.81,
  serviceFeeTaxIncluded: true,
  serviceFeeTaxRatePercentage: 19,
  previousPayoutAmount: 0,
  totalDeductionsAmount: 182.8,
  currentNetAmount: 817.2,
  reconciliationDifferenceAmount: 0,
  availablePayoutBalance: 1_200,
  payoutCycle: "WEEKLY",
  nextPayoutAt: null,
  automaticPayout: null,
  currency: "EUR",
  customerWalletExposure: null,
  activePlan: null,
  ...overrides,
});

describe("wallet payout presentation helpers", () => {
  it("separates direct/COD receipts from platform-held money", () => {
    expect(getDirectCollectedAmount(wallet())).toBe(500);
  });

  it("uses contract values without recalculating them", () => {
    expect(
      getCurrentPeriodNetContribution(
        wallet({ currentNetAmount: 777 }),
      ),
    ).toEqual({ amount: 777, derived: false });
    expect(
      getCarryForwardAmount(wallet({ carryForwardAvailableAmount: 333 })),
    ).toEqual({
      amount: 333,
      derived: false,
    });
  });

  it("does not invent current or carry-forward amounts when the API omits them", () => {
    const current = getCurrentPeriodNetContribution(
      wallet({
        currentNetAmount: null,
        currentPeriodNetContributionAmount: null,
      }),
    );
    expect(current).toEqual({ amount: null, derived: false });
    expect(getCarryForwardAmount(wallet())).toEqual({
      amount: null,
      derived: false,
    });
  });

  it("shows the available/current reconciliation only when every API value exists", () => {
    expect(
      hasCompleteWalletReconciliation(
        wallet({
          availablePayoutBalance: 769.1,
          currentNetAmount: 769.1,
          totalDeductionsAmount: 130.9,
          reconciliationDifferenceAmount: 0,
        }),
      ),
    ).toBe(true);
    expect(
      hasCompleteWalletReconciliation(
        wallet({ reconciliationDifferenceAmount: null }),
      ),
    ).toBe(false);
  });

  it("blocks manual requests for every approved provider configuration", () => {
    expect(
      getApprovedPayoutProviders([
        {
          provider: "PAYPAL",
          enabled: false,
          publicDetails: {},
          credentialsConfigured: true,
          approvedAt: "2026-11-20",
        },
        {
          provider: "STRIPE",
          enabled: true,
          publicDetails: {},
          credentialsConfigured: true,
          approvedAt: null,
        },
        {
          provider: "STRIPE",
          enabled: false,
          publicDetails: {},
          credentialsConfigured: false,
          approvedAt: null,
        },
      ]),
    ).toHaveLength(2);
  });

  it("returns honest unavailable values when older contracts omit formula inputs", () => {
    const legacy = wallet({
      currentNetAmount: null,
      currentPeriodNetContributionAmount: null,
      ledgerBalance: null,
    });
    expect(getCurrentPeriodNetContribution(legacy)).toEqual({
      amount: null,
      derived: false,
    });
    expect(getWalletReconciliation(legacy).ledger).toBeNull();
  });
});
