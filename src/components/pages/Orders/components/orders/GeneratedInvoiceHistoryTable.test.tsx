// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GeneratedInvoiceHistoryTable } from "./GeneratedInvoiceHistoryTable";

const invalidateQueries = vi.fn();
let lastQueryKeys: unknown[][] = [];
const invoices = Array.from({ length: 50 }, (_, index) => ({
  id: `invoice-${index + 1}`,
  invoiceNumber: `INV-${index + 1}`,
  kind: "WEEKLY_PAYOUT",
  status: "PAID",
  currency: "EUR",
  totalAmount: 100,
  generatedAt: new Date(2026, 10, 30, 12, 0, index).toISOString(),
}));

vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: (namespace: string) =>
    (key: string, values?: Record<string, unknown>) => {
      if (key === "generatedHistory.pageSummary") return `Page ${values?.page} · ${values?.count} documents`;
      if (key === "generatedHistory.previous") return "Previous";
      if (key === "generatedHistory.next") return "Next";
      if (key === "generatedHistory.fromDate") return "From date";
      if (key === "generatedHistory.toDate") return "To date";
      if (key === "viewInvoice") return "View invoice";
      if (key === "downloadInvoice") return "Download invoice";
      return `${namespace}.${key}`;
    },
}));
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { restaurantId: "restaurant-1" },
    branchId: null,
    isBranchAdmin: false,
  }),
}));
vi.mock("@/hooks/useOrders", () => ({
  useSendOrderInvoiceEmail: () => ({ mutate: vi.fn() }),
}));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries }),
  useQueries: ({ queries }: { queries: Array<{ queryKey: unknown[] }> }) => {
    lastQueryKeys = queries.map((query) => query.queryKey);
    return queries.map((query) => {
      const cursor = query.queryKey[9];
      return {
        data: {
          data: cursor ? [invoices[0]] : invoices,
          meta: cursor
            ? { hasMore: false, nextCursor: null }
            : { hasMore: true, nextCursor: "cursor-2" },
        },
        isLoading: false,
        isFetching: false,
        isError: false,
        refetch: vi.fn(),
      };
    });
  },
}));
vi.mock("@/services/reports/reports.api", () => ({
  getGeneratedInvoices: vi.fn(),
  downloadGeneratedInvoicePdf: vi.fn(async () => new Blob(["pdf"])),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("GeneratedInvoiceHistoryTable pagination", () => {
  beforeEach(() => {
    invalidateQueries.mockReset();
    lastQueryKeys = [];
    vi.stubGlobal("open", vi.fn(() => ({ opener: null, close: vi.fn(), location: { href: "" } })));
    Object.defineProperty(URL, "createObjectURL", { value: vi.fn(() => "blob:test"), configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true });
  });

  it("renders a full page, sends one bounded cursor request, resets filters, and invalidates cache after an action", async () => {
    render(
      <GeneratedInvoiceHistoryTable
        mode="billing"
        restaurantId="restaurant-1"
      />,
    );

    expect(screen.getByRole("navigation", { name: "Page 1 · 50 documents" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => {
      expect(lastQueryKeys.every((key) => key[9] === "cursor-2")).toBe(true);
      expect(lastQueryKeys.every((key) => key[10] === 50)).toBe(true);
    });
    expect(screen.getByRole("navigation", { name: "Page 2 · 1 documents" })).toBeTruthy();

    fireEvent.change(screen.getByLabelText("From date"), {
      target: { value: "2026-11-01" },
    });
    await waitFor(() => {
      expect(lastQueryKeys.every((key) => key[9] === undefined)).toBe(true);
      expect(lastQueryKeys.every((key) => key[6] === "2026-11-01")).toBe(true);
    });
    expect(screen.getByRole("navigation", { name: "Page 1 · 50 documents" })).toBeTruthy();

    fireEvent.click(screen.getAllByRole("button", { name: "View invoice" })[0]);
    await waitFor(() => {
      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: ["reports", "generated-invoices"],
      });
    });
  }, 15_000);
});
