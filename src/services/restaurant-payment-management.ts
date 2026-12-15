import { httpClient } from "@/lib/axios";
import {
  PAYMENT_METHOD_CODES,
  type PaymentMethodCode,
} from "@/types/payment-methods";

const paymentMethodCodeSet = new Set<string>(PAYMENT_METHOD_CODES);

type RecordValue = Record<string, unknown>;

export type RestaurantPaymentLedgerEntry = {
  id: string;
  type: string | null;
  status: string | null;
  paymentMethod: string | null;
  amount: number | null;
  currency: string | null;
  createdAt: string | null;
};

export type RestaurantPaymentManagement = {
  restaurantId: string | null;
  activePlatformPaymentMethods: PaymentMethodCode[];
  allowedPaymentMethods: PaymentMethodCode[];
  customerPaymentMethods: PaymentMethodCode[];
  walletEnabled: boolean;
  paymentMethodsNote: string;
  estimatedAvailableBalance: number | null;
  currency: string | null;
  paymentSummary: RecordValue;
  walletExposure: RecordValue;
  stripeAccount: RecordValue;
  lastTransfer: RecordValue | null;
  recentLedger: RestaurantPaymentLedgerEntry[];
};

export type RestaurantWallet = {
  type: string | null;
  balance: number | null;
  ledgerBalance: number | null;
  currentPeriodNetContributionAmount: number | null;
  carryForwardAvailableAmount: number | null;
  totalOrderAmount: number | null;
  platformCollectedAmount: number | null;
  platformHeldAmount: number | null;
  grossCollectedAmount: number | null;
  commissionLiabilityAmount: number | null;
  commissionLiabilityNetAmount: number | null;
  commissionTaxIncluded: boolean | null;
  restaurantTransactionFeeAmount: number | null;
  restaurantTransactionFeeNetAmount: number | null;
  restaurantTransactionFeesTaxIncluded: boolean | null;
  vatPercentage: number | null;
  vatAmount: number | null;
  billingMonth: string | null;
  billingPeriod: {
    from: string | null;
    to: string | null;
  } | null;
  payoutPeriod: {
    from: string | null;
    to: string | null;
  } | null;
  monthlyFeeAmount: number | null;
  configuredMonthlyFeeAmount: number | null;
  monthlyFeeScheduledToDate: number | null;
  monthlyFeeDeductedBefore: number | null;
  monthlyFeeDeductedAmount: number | null;
  monthlyFeeVatAmount: number | null;
  monthlyFeeDeductedThisMonth: number | null;
  monthlyFeeDueNextPayoutAmount: number | null;
  monthlyFeeOutstandingAmount: number | null;
  serviceFeeNetAmount: number | null;
  serviceFeeAmount: number | null;
  serviceFeeDeductedNetAmount: number | null;
  serviceFeeDeductedAmount: number | null;
  serviceFeeTaxIncluded: boolean | null;
  serviceFeeTaxRatePercentage: number | null;
  previousPayoutAmount: number | null;
  totalDeductionsAmount: number | null;
  currentNetAmount: number | null;
  reconciliationDifferenceAmount: number | null;
  availablePayoutBalance: number | null;
  payoutCycle: string | null;
  nextPayoutAt: string | null;
  automaticPayout: {
    enabled: boolean | null;
    provider: string | null;
    status: string | null;
    reason: string | null;
  } | null;
  currency: string | null;
  customerWalletExposure: {
    accountCount: number | null;
    totalBalance: number | null;
  } | null;
  activePlan: {
    subscriptionId: string | null;
    id: string | null;
    name: string | null;
    billingModel: string | null;
    commissionType: string | null;
    commissionPercentage: number | null;
    commissionFixedAmount: number | null;
    commissionCapAmount: number | null;
    vatPercentage: number | null;
    payoutCycle: string | null;
  } | null;
};

export type RestaurantPayoutRequestStatus =
  "REQUESTED" | "APPROVED" | "PAID" | "REJECTED" | string;

export type RestaurantPayoutRequest = {
  id: string;
  amount: number | null;
  currency: string | null;
  status: RestaurantPayoutRequestStatus | null;
  bankDetails: RecordValue;
  note: string | null;
  paymentReference: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type CreateRestaurantPayoutRequestPayload = {
  amount: number;
  currency: string;
  bankDetails: {
    bankName: string;
    accountTitle: string;
    accountNumber: string;
    iban?: string;
    phone?: string;
  };
  note?: string;
};

export type UpdateRestaurantPaymentMethodsPayload = {
  customerPaymentMethods: PaymentMethodCode[];
};

export type RestaurantPayoutProvider = "STRIPE" | "PAYPAL";

export type RestaurantPayoutProviderRequest = {
  provider: RestaurantPayoutProvider;
  status: "REQUESTED" | "APPROVED" | "REJECTED";
  publicDetails: RecordValue;
  credentialsSubmitted: boolean;
  note: string | null;
  requestedAt: string | null;
  rejectionReason: string | null;
};

export type RestaurantPayoutProviderConfiguration = {
  provider: RestaurantPayoutProvider;
  enabled: boolean;
  publicDetails: RecordValue;
  credentialsConfigured: boolean;
  approvedAt: string | null;
};

export type RestaurantPayoutProviderSettings = {
  requests: RestaurantPayoutProviderRequest[];
  configurations: RestaurantPayoutProviderConfiguration[];
};

const isRecord = (value: unknown): value is RecordValue =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const getRecord = (value: unknown): RecordValue =>
  isRecord(value) ? value : {};

const getString = (value: unknown, fallback: string | null = null) => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

const getNumber = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const getBoolean = (value: unknown, fallback = false) =>
  typeof value === "boolean" ? value : fallback;

const unwrapData = (response: unknown) => {
  const record = getRecord(response);
  return record.data ?? response;
};

const normalizePaymentMethod = (value: unknown): PaymentMethodCode | null => {
  const normalized = getString(value, "")?.trim().toUpperCase();
  return normalized && paymentMethodCodeSet.has(normalized)
    ? (normalized as PaymentMethodCode)
    : null;
};

const normalizePaymentMethods = (value: unknown): PaymentMethodCode[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map(normalizePaymentMethod)
    .filter((method): method is PaymentMethodCode => Boolean(method));
};

const firstRecord = (...values: unknown[]) => {
  for (const value of values) {
    if (isRecord(value)) return value;
  }

  return {};
};

const firstArray = (...values: unknown[]) => {
  for (const value of values) {
    if (Array.isArray(value)) return value;
  }

  return [];
};

const normalizeLedgerEntry = (
  value: unknown,
): RestaurantPaymentLedgerEntry | null => {
  if (!isRecord(value)) return null;

  return {
    id: getString(value.id, "payment-ledger-entry") ?? "payment-ledger-entry",
    type: getString(value.type),
    status: getString(value.status ?? value.paymentStatus),
    paymentMethod: getString(value.paymentMethod),
    amount: getNumber(value.amount ?? value.totalAmount ?? value.netAmount),
    currency: getString(value.currency),
    createdAt: getString(value.createdAt),
  };
};

const normalizeWallet = (response: unknown): RestaurantWallet => {
  const data = getRecord(unwrapData(response));
  const wallet = firstRecord(data.wallet, data.account, data);
  const activePlan = getRecord(wallet.activePlan);
  const billingPeriod = getRecord(wallet.billingPeriod);
  const payoutPeriod = getRecord(wallet.payoutPeriod ?? wallet.billingPeriod);
  const customerWalletExposure = firstRecord(
    wallet.customerWalletExposure,
    data.customerWalletExposure,
  );
  const automaticPayout = getRecord(wallet.automaticPayout);
  const monthlyFee = getRecord(wallet.monthlyFee);

  return {
    type: getString(wallet.type, "RESTAURANT_WALLET"),
    balance: getNumber(
      wallet.balance ?? wallet.availableBalance ?? wallet.amount,
    ),
    ledgerBalance: getNumber(wallet.ledgerBalance ?? wallet.balance),
    currentPeriodNetContributionAmount: getNumber(
      wallet.currentPeriodNetContributionAmount,
    ),
    carryForwardAvailableAmount: getNumber(wallet.carryForwardAvailableAmount),
    totalOrderAmount: getNumber(wallet.totalOrderAmount),
    platformCollectedAmount: getNumber(
      wallet.platformCollectedAmount ?? wallet.grossCollectedAmount,
    ),
    platformHeldAmount: getNumber(
      wallet.platformHeldAmount ?? wallet.platformCollectedAmount,
    ),
    grossCollectedAmount: getNumber(wallet.grossCollectedAmount),
    commissionLiabilityAmount: getNumber(wallet.commissionLiabilityAmount),
    commissionLiabilityNetAmount: getNumber(
      wallet.commissionLiabilityNetAmount,
    ),
    commissionTaxIncluded:
      typeof wallet.commissionTaxIncluded === "boolean"
        ? wallet.commissionTaxIncluded
        : null,
    restaurantTransactionFeeAmount: getNumber(
      wallet.restaurantTransactionFeeAmount,
    ),
    restaurantTransactionFeeNetAmount: getNumber(
      wallet.restaurantTransactionFeeNetAmount,
    ),
    restaurantTransactionFeesTaxIncluded:
      typeof wallet.restaurantTransactionFeesTaxIncluded === "boolean"
        ? wallet.restaurantTransactionFeesTaxIncluded
        : null,
    vatPercentage: getNumber(
      wallet.taxRatePercentage ?? wallet.vatPercentage,
    ),
    vatAmount: getNumber(wallet.vatAmount),
    billingMonth: getString(wallet.billingMonth),
    billingPeriod: Object.keys(billingPeriod).length
      ? {
          from: getString(billingPeriod.from),
          to: getString(billingPeriod.to),
        }
      : null,
    payoutPeriod: Object.keys(payoutPeriod).length
      ? {
          from: getString(payoutPeriod.from),
          to: getString(payoutPeriod.to),
        }
      : null,
    monthlyFeeAmount: getNumber(
      wallet.monthlyFeeAmount ?? wallet.configuredMonthlyFeeAmount,
    ),
    configuredMonthlyFeeAmount: getNumber(
      wallet.configuredMonthlyFeeAmount ?? wallet.monthlyFeeAmount,
    ),
    monthlyFeeScheduledToDate: getNumber(wallet.monthlyFeeScheduledToDate),
    monthlyFeeDeductedBefore: getNumber(wallet.monthlyFeeDeductedBefore),
    monthlyFeeDeductedAmount: getNumber(wallet.monthlyFeeDeductedAmount),
    monthlyFeeVatAmount: getNumber(wallet.monthlyFeeVatAmount),
    monthlyFeeDeductedThisMonth: getNumber(wallet.monthlyFeeDeductedThisMonth),
    monthlyFeeDueNextPayoutAmount: getNumber(
      monthlyFee.dueNextPayoutAmount ?? wallet.monthlyFeeDueNextPayoutAmount,
    ),
    monthlyFeeOutstandingAmount: getNumber(wallet.monthlyFeeOutstandingAmount),
    serviceFeeNetAmount: getNumber(wallet.serviceFeeNetAmount),
    serviceFeeAmount: getNumber(wallet.serviceFeeAmount),
    // The commission-liability names are backend-provided deprecated aliases
    // for these exact deducted values. Configured service-fee totals are not.
    serviceFeeDeductedNetAmount: getNumber(
      wallet.serviceFeeDeductedNetAmount ??
        wallet.commissionLiabilityNetAmount,
    ),
    serviceFeeDeductedAmount: getNumber(
      wallet.serviceFeeDeductedAmount ?? wallet.commissionLiabilityAmount,
    ),
    serviceFeeTaxIncluded:
      typeof wallet.serviceFeeTaxIncluded === "boolean"
        ? wallet.serviceFeeTaxIncluded
        : null,
    serviceFeeTaxRatePercentage: getNumber(
      wallet.serviceFeeTaxRatePercentage,
    ),
    previousPayoutAmount: getNumber(wallet.previousPayoutAmount),
    totalDeductionsAmount: getNumber(wallet.totalDeductionsAmount),
    currentNetAmount: getNumber(
      wallet.currentNetAmount ?? wallet.currentPeriodNetContributionAmount,
    ),
    reconciliationDifferenceAmount: getNumber(
      wallet.reconciliationDifferenceAmount,
    ),
    availablePayoutBalance: getNumber(
      wallet.availablePayoutBalance ??
        wallet.availableBalance ??
        wallet.balance,
    ),
    payoutCycle: getString(wallet.payoutCycle ?? activePlan.payoutCycle),
    nextPayoutAt: getString(wallet.nextPayoutAt),
    automaticPayout: Object.keys(automaticPayout).length
      ? {
          enabled:
            typeof automaticPayout.enabled === "boolean"
              ? automaticPayout.enabled
              : null,
          provider: getString(automaticPayout.provider),
          status: getString(automaticPayout.status),
          reason: getString(automaticPayout.reason),
        }
      : null,
    currency: getString(wallet.currency ?? data.currency),
    customerWalletExposure: Object.keys(customerWalletExposure).length
      ? {
          accountCount: getNumber(customerWalletExposure.accountCount),
          totalBalance: getNumber(
            customerWalletExposure.totalBalance ??
              customerWalletExposure.balance ??
              customerWalletExposure.totalExposure ??
              customerWalletExposure.amount ??
              customerWalletExposure.walletAmount,
          ),
        }
      : null,
    activePlan: Object.keys(activePlan).length
      ? {
          subscriptionId: getString(activePlan.subscriptionId),
          id: getString(activePlan.id),
          name: getString(activePlan.name),
          billingModel: getString(activePlan.billingModel),
          commissionType: getString(activePlan.commissionType),
          commissionPercentage: getNumber(activePlan.commissionPercentage),
          commissionFixedAmount: getNumber(activePlan.commissionFixedAmount),
          commissionCapAmount:
            activePlan.commissionCapAmount === null ||
            activePlan.commissionCapAmount === undefined
              ? null
              : getNumber(activePlan.commissionCapAmount),
          vatPercentage: getNumber(activePlan.vatPercentage),
          payoutCycle: getString(activePlan.payoutCycle),
        }
      : null,
  };
};

const normalizePayoutRequest = (
  value: unknown,
): RestaurantPayoutRequest | null => {
  if (!isRecord(value)) return null;

  return {
    id: getString(value.id, "payout-request") ?? "payout-request",
    amount: getNumber(value.amount),
    currency: getString(value.currency),
    status: getString(value.status),
    bankDetails: getRecord(value.bankDetails),
    note: getString(value.note),
    paymentReference: getString(value.paymentReference),
    createdAt: getString(value.createdAt),
    updatedAt: getString(value.updatedAt),
  };
};

export type RestaurantPayoutRequestsPage = {
  data: RestaurantPayoutRequest[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

const normalizePayoutRequests = (
  response: unknown,
  page: number,
  limit: number,
): RestaurantPayoutRequestsPage => {
  const data = unwrapData(response);
  const record = getRecord(data);
  const rows = firstArray(
    data,
    record.items,
    record.requests,
    record.payoutRequests,
    record.data,
  );
  const requests = rows
    .map(normalizePayoutRequest)
    .filter((request): request is RestaurantPayoutRequest => Boolean(request));
  const responseRecord = getRecord(response);
  const meta = firstRecord(responseRecord.meta, record.meta);
  const total = getNumber(meta.total) || requests.length;
  const normalizedLimit = getNumber(meta.limit) || limit;

  return {
    data: requests,
    meta: {
      page: getNumber(meta.page) || page,
      limit: normalizedLimit,
      total,
      totalPages:
        getNumber(meta.totalPages) ||
        Math.max(1, Math.ceil(total / normalizedLimit)),
    },
  };
};

export const normalizeRestaurantPaymentManagement = (
  response: unknown,
): RestaurantPaymentManagement => {
  const data = getRecord(unwrapData(response));
  const restaurant = getRecord(data.restaurant);
  const settings = getRecord(restaurant.settings);
  const payments = firstRecord(data.payments, settings.payments);
  const paymentsMethods = getRecord(payments.methods);
  const payouts = getRecord(payments.payouts);
  const methodSettings = firstRecord(
    paymentsMethods.restaurantMethods,
    data.restaurantPaymentMethods,
    data.configuredPaymentMethods,
    data.paymentMethods,
    data.methods,
  );
  const stripeAccount = firstRecord(
    payments.stripe,
    data.stripeAccount,
    data.stripe,
    data.restaurantStripeAccount,
    payouts.stripeAccount,
  );
  const walletExposure = firstRecord(
    payments.wallet,
    data.customerWalletExposure,
    data.walletExposure,
    data.wallet,
  );
  const paymentSummary = firstRecord(
    payments.summary,
    data.paymentTransactionSummary,
    data.transactionSummary,
    data.paymentSummary,
    data.summary,
  );
  const recentLedger = firstArray(
    data.transactions,
    data.recentLedger,
    data.ledger,
    data.recentTransactions,
  )
    .map(normalizeLedgerEntry)
    .filter((entry): entry is RestaurantPaymentLedgerEntry => Boolean(entry));
  const activePlatformPaymentMethods = normalizePaymentMethods(
    firstArray(
      paymentsMethods.activePlatformMethods,
      data.activePlatformPaymentMethods,
      data.platformPaymentMethods,
      data.activePaymentMethods,
    ),
  );
  const allowedPaymentMethods = normalizePaymentMethods(
    methodSettings.allowedPaymentMethods ??
      methodSettings.allowedMethods ??
      methodSettings.methods,
  );
  const walletEnabled =
    getBoolean(methodSettings.walletEnabled) ||
    allowedPaymentMethods.includes("WALLET");
  const customerPaymentMethods = normalizePaymentMethods(
    methodSettings.customerPaymentMethods ?? allowedPaymentMethods,
  ).filter((method) => allowedPaymentMethods.includes(method));

  return {
    restaurantId: getString(data.restaurantId ?? restaurant.id),
    activePlatformPaymentMethods,
    allowedPaymentMethods,
    customerPaymentMethods,
    walletEnabled,
    estimatedAvailableBalance: getNumber(
      paymentSummary.estimatedAvailableBalance ??
        payments.estimatedAvailableBalance ??
        data.estimatedAvailableBalance ??
        data.availableBalance ??
        getRecord(data.balance).estimatedAvailableBalance,
    ),
    currency: getString(
      payments.currency ?? data.currency ?? getRecord(data.balance).currency,
    ),
    paymentSummary,
    walletExposure,
    stripeAccount,
    lastTransfer: firstRecord(
      data.lastTransfer,
      payouts.lastTransfer,
      stripeAccount.lastTransfer,
    ),
    recentLedger,
    paymentMethodsNote: getString(methodSettings.note, "") ?? "",
  };
};

export const getRestaurantPaymentManagement = async (restaurantId: string) => {
  const response = await httpClient.get<unknown>(
    `/payments/restaurants/${restaurantId}/management`,
  );

  return normalizeRestaurantPaymentManagement(response);
};

export const updateRestaurantPaymentMethods = (
  restaurantId: string,
  payload: UpdateRestaurantPaymentMethodsPayload,
) =>
  httpClient.patch<unknown, UpdateRestaurantPaymentMethodsPayload>(
    `/payments/restaurants/${restaurantId}/customer-methods`,
    payload,
  );

export const getRestaurantWallet = async (restaurantId: string) => {
  const response = await httpClient.get<unknown>(
    `/payments/restaurants/${restaurantId}/wallet`,
    {
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    },
  );

  return normalizeWallet(response);
};

export const getRestaurantPayoutRequests = async (
  restaurantId: string,
  page = 1,
  limit = 8,
) => {
  const response = await httpClient.get<unknown>(
    `/payments/restaurants/${restaurantId}/payout-requests`,
    { params: { page, limit } },
  );

  return normalizePayoutRequests(response, page, limit);
};

export const createRestaurantPayoutRequest = (
  restaurantId: string,
  payload: CreateRestaurantPayoutRequestPayload,
) =>
  httpClient.post<unknown, CreateRestaurantPayoutRequestPayload>(
    `/payments/restaurants/${restaurantId}/payout-requests`,
    payload,
  );

export const getRestaurantPayoutProviderRequests = async (
  restaurantId: string,
): Promise<RestaurantPayoutProviderSettings> => {
  const response = await httpClient.get<unknown>(
    `/payments/restaurants/${restaurantId}/payout-provider-requests`,
  );
  const data = getRecord(unwrapData(response));
  const requests = Array.isArray(data.requests) ? data.requests : [];
  const configurations = Array.isArray(data.configurations)
    ? data.configurations
    : [];

  return {
    requests: requests.filter(isRecord).map((request) => ({
      provider: getString(
        request.provider,
        "STRIPE",
      ) as RestaurantPayoutProvider,
      status: getString(
        request.status,
        "REQUESTED",
      ) as RestaurantPayoutProviderRequest["status"],
      publicDetails: getRecord(request.publicDetails),
      credentialsSubmitted: getBoolean(request.credentialsSubmitted),
      note: getString(request.note),
      requestedAt: getString(request.requestedAt),
      rejectionReason: getString(request.rejectionReason),
    })),
    configurations: configurations.filter(isRecord).map((configuration) => ({
      provider: getString(
        configuration.provider,
        "STRIPE",
      ) as RestaurantPayoutProvider,
      enabled: getBoolean(configuration.enabled),
      publicDetails: getRecord(configuration.publicDetails),
      credentialsConfigured: getBoolean(configuration.credentialsConfigured),
      approvedAt: getString(configuration.approvedAt),
    })),
  };
};
