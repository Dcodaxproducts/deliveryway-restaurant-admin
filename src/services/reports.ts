import { api } from "@/lib/axios";

/**
 * ==============================
 * TYPES
 * ==============================
 */

export type BaseReportParams = {
  restaurantId?: string;
  branchId?: string;
};

export type ReportOrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "PICKED_UP"
  | "READY_TO_SERVE"
  | "SERVED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED";

export type ReportOrderType = "DELIVERY" | "TAKEAWAY" | "DINE_IN";

export type ReportPaymentStatus =
  "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";

export type ReportKind = "order" | "group-orders";

export type OrdersReportParams = BaseReportParams & {
  fromDate?: string;
  toDate?: string;
  status?: ReportOrderStatus | string;
  orderType?: ReportOrderType | string;
  paymentStatus?: ReportPaymentStatus | string;
  kind?: ReportKind | string;
  excludeStatus?: ReportOrderStatus | string;
  orderTimeFrom?: string;
  orderTimeTo?: string;
  isScheduled?: boolean;
};

export type FinancialReportParams = BaseReportParams & {
  fromDate?: string;
  toDate?: string;
};

export type MenuExportReportParams = BaseReportParams & {
  categoryId?: string;
  menuId?: string;
  includeInactive?: boolean;
};

export type OrdersExportReportParams = BaseReportParams & {
  status?: ReportOrderStatus | string;
  orderType?: ReportOrderType | string;
  paymentStatus?: ReportPaymentStatus | string;
  kind?: ReportKind | string;
  fromDate?: string;
  toDate?: string;
};

export type CustomersExportReportParams = BaseReportParams & {
  isActive?: boolean;
  isVerified?: boolean;
  search?: string;
  fromDate?: string;
  toDate?: string;
};

/**
 * Kept for backward compatibility where existing components already import ExportReportParams.
 * Prefer using MenuExportReportParams, OrdersExportReportParams, or CustomersExportReportParams
 * in new code.
 */
export type ExportReportParams = BaseReportParams & {
  categoryId?: string;
  menuId?: string;
  includeInactive?: boolean;

  status?: ReportOrderStatus | string;
  orderType?: ReportOrderType | string;
  paymentStatus?: ReportPaymentStatus | string;
  kind?: ReportKind | string;

  isActive?: boolean;
  isVerified?: boolean;
  search?: string;

  fromDate?: string;
  toDate?: string;
};

export type CsvExportPayload = {
  fileName: string;
  mimeType: string;
  rowCount: number;
  content: string;
};

export type CsvExportResponse = {
  success: boolean;
  data: CsvExportPayload;
  message?: string;
};

export type InvoiceOrderStatus = ReportOrderStatus;

export type InvoiceOrderType = ReportOrderType;

export type InvoicePaymentStatus = ReportPaymentStatus;

export type InvoiceKind = ReportKind;

export type AdminInvoicesParams = BaseReportParams & {
  fromDate?: string;
  toDate?: string;
  status?: InvoiceOrderStatus | string;
  orderType?: InvoiceOrderType | string;
  paymentStatus?: InvoicePaymentStatus | string;
  kind?: InvoiceKind | string;
};

export type AdminInvoiceDetailsParams = BaseReportParams & {
  orderId: string;
};

export type GeneratedInvoiceKind = "ORDER" | "SUBSCRIPTION" | "WEEKLY_PAYOUT";
export type GeneratedInvoicePdfParams = BaseReportParams & {
  kind?: GeneratedInvoiceKind | string;
  locale?: "en" | "de";
};

export type GeneratedInvoiceStatus =
  | "DRAFT"
  | "GENERATED"
  | "ISSUED"
  | "SENT"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "VOID";

export type GeneratedInvoicesParams = BaseReportParams & {
  kind?: GeneratedInvoiceKind | string;
  kinds?: GeneratedInvoiceKind[];
  status?: GeneratedInvoiceStatus | string;
  subscriptionId?: string;
  orderId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
};

export type ReportRestaurant = {
  id: string;
  name: string;
  slug?: string;
};

export type ReportBranch = {
  id: string;
  name: string;
};

export type ReportCustomer = {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  name?: string;
};

export type InvoiceTransaction = {
  id: string;
  type: string;
  status: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  providerRef?: string | null;
  processedAt?: string | null;
  createdAt?: string;
};

export type InvoiceItem = {
  id: string;
  menuItemId: string;
  menuItemName: string;
  variationId?: string | null;
  variationName?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  note?: string | null;
  snapshotModifiers?: any[];
  createdAt?: string;
};

export type GeneratedInvoiceAuditActor = {
  id: string | null;
  displayName: string | null;
  email: string | null;
};

export type GeneratedInvoiceAuditEvent = {
  id: string;
  type:
    "GENERATED" | "DOWNLOADED" | "EMAILED" | "CANCELLED" | "RECREATED" | string;
  occurredAt: string;
  actor: GeneratedInvoiceAuditActor;
};

export type GeneratedInvoice = {
  id: string;
  invoiceNumber: string;
  kind: GeneratedInvoiceKind | string;
  status: GeneratedInvoiceStatus | string;
  tenantId?: string | null;
  restaurantId?: string | null;
  branchId?: string | null;
  customerId?: string | null;
  orderId?: string | null;
  subscriptionId?: string | null;
  periodFrom?: string | null;
  periodTo?: string | null;
  currency?: string | null;
  totalAmount: number;
  sentCount: number;
  downloadedCount: number;
  downloadCount?: number | string | null;
  downloadsCount?: number | string | null;
  lastSentAt?: string | null;
  lastSentTo?: string | null;
  generatedAt?: string | null;
  generationSource?: "AUTOMATIC" | "MANUAL";
  generatedBy?: GeneratedInvoiceAuditActor | null;
  generationReason?: string | null;
  locale?: string | null;
  auditEvents?: GeneratedInvoiceAuditEvent[];
  mimeType?: string | null;
  createdAt?: string;
  updatedAt?: string;
  documentType?: string | null;
  restaurant?: ReportRestaurant | null;
  branch?: ReportBranch | null;
  tenant?: { id: string; name: string } | null;
  tenantSnapshot?: { id?: string | null; name?: string | null } | null;
  restaurantSnapshot?: { id?: string | null; name?: string | null } | null;
  branchSnapshot?: { id?: string | null; name?: string | null } | null;
};

export type GeneratedInvoicesResponse = {
  success?: boolean;
  data: GeneratedInvoice[];
  message?: string;
  meta?: {
    page?: number;
    total?: number;
    totalPages?: number;
    hasMore?: boolean;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
    limit?: number;
  };
};

export type AdminInvoice = {
  invoiceNumber: string;
  orderId: string;

  restaurant: ReportRestaurant;
  branch: ReportBranch;
  customer: ReportCustomer;

  orderType: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;

  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  walletAppliedAmount: number;
  loyaltyDiscountAmount: number;
  totalAmount: number;
  currency?: string;

  paidAt?: string | null;
  issuedAt?: string | null;
  dueAt?: string | null;
  orderTime?: string | null;

  itemsCount: number;
  transactions: InvoiceTransaction[];

  tenantId?: string;
  couponCode?: string | null;
  items?: InvoiceItem[];
};

export type AdminInvoicesResponse = {
  success: boolean;
  data: AdminInvoice[];
  message?: string;
};

export type AdminInvoiceDetailsResponse = {
  success: boolean;
  data: AdminInvoice;
  message?: string;
};

/**
 * ==============================
 * HELPERS
 * ==============================
 */

const cleanParams = <T extends Record<string, any>>(params?: T) => {
  if (!params) return undefined;

  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      return value !== undefined && value !== null && value !== "";
    }),
  );

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
};

/**
 * ==============================
 * REPORT SUMMARY APIS
 * ==============================
 */

export const getOrdersReport = async (params?: OrdersReportParams) => {
  const { data } = await api.get("/admin/reports/orders", {
    params: cleanParams(params),
  });

  return data;
};

export const getFinancialReport = async (params?: FinancialReportParams) => {
  const { data } = await api.get("/admin/reports/financial", {
    params: cleanParams(params),
  });

  return data;
};

/**
 * ==============================
 * INVOICE REPORT APIS
 * ==============================
 */

export const getGeneratedInvoices = async (
  params?: GeneratedInvoicesParams,
): Promise<GeneratedInvoicesResponse> => {
  const { data } = await api.get("/admin/reports/generated-invoices", {
    params: cleanParams({
      ...params,
      kinds: params?.kinds?.join(","),
    }),
  });

  return data;
};

export const downloadGeneratedInvoicePdf = async (
  invoiceId: string,
  params?: GeneratedInvoicePdfParams,
) => {
  const response = await api.get(
    `/admin/reports/generated-invoices/${invoiceId}/pdf`,
    {
      params: cleanParams(params),
      responseType: "blob",
    },
  );

  return response.data as Blob;
};

export const getAdminReportInvoices = async (
  params?: AdminInvoicesParams,
): Promise<AdminInvoicesResponse> => {
  const { data } = await api.get("/admin/reports/invoices", {
    params: cleanParams(params),
  });

  return data;
};

export const getAdminReportInvoiceDetails = async ({
  orderId,
  restaurantId,
  branchId,
}: AdminInvoiceDetailsParams): Promise<AdminInvoiceDetailsResponse> => {
  const { data } = await api.get(`/admin/reports/invoices/${orderId}`, {
    params: cleanParams({
      restaurantId,
      branchId,
    }),
  });

  return data;
};

/**
 * ==============================
 * EXPORT APIS
 * ==============================
 */

export const exportMenuReport = async (
  params?: MenuExportReportParams,
): Promise<CsvExportResponse> => {
  const { data } = await api.get("/admin/reports/menu/export", {
    params: cleanParams(params),
  });

  return data;
};

export const exportOrdersReport = async (
  params?: OrdersExportReportParams,
): Promise<CsvExportResponse> => {
  const { data } = await api.get("/admin/reports/orders/export", {
    params: cleanParams(params),
  });

  return data;
};

export const exportCustomersReport = async (
  params?: CustomersExportReportParams,
): Promise<CsvExportResponse> => {
  const { data } = await api.get("/admin/reports/customers/export", {
    params: cleanParams(params),
  });

  return data;
};
