import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/axios";
import { getGeneratedInvoices } from "@/services/reports";

vi.mock("@/lib/axios", () => ({
  api: { get: vi.fn() },
}));

const mockedGet = vi.mocked(api.get);

describe("reports service", () => {
  beforeEach(() => mockedGet.mockReset());

  it("serializes generated invoice kinds as the API DTO comma-separated contract", async () => {
    mockedGet.mockResolvedValue({
      data: { data: [], meta: { hasMore: false, nextCursor: null, limit: 50 } },
    });

    await getGeneratedInvoices({
      restaurantId: "restaurant-1",
      kinds: ["SUBSCRIPTION", "WEEKLY_PAYOUT"],
      cursor: "invoice-1",
      limit: 50,
    });

    expect(mockedGet).toHaveBeenCalledWith(
      "/admin/reports/generated-invoices",
      {
        params: {
          restaurantId: "restaurant-1",
          kinds: "SUBSCRIPTION,WEEKLY_PAYOUT",
          cursor: "invoice-1",
          limit: 50,
        },
      },
    );
  });
});
