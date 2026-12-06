import { beforeEach, describe, expect, it, vi } from "vitest";

import { httpClient } from "@/lib/axios";
import {
  getLegalProfile,
  normalizeLegalProfileResponse,
  updateLegalProfile,
} from "@/services/legal-profile";

vi.mock("@/lib/axios", () => ({
  httpClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockedHttpClient = vi.mocked(httpClient);

describe("legal profile service", () => {
  beforeEach(() => {
    mockedHttpClient.get.mockReset();
    mockedHttpClient.patch.mockReset();
  });

  it("normalizes nested legal profile responses", () => {
    expect(
      normalizeLegalProfileResponse({
        data: {
          restaurantId: "restaurant-1",
          legalProfile: {
            ownerName: "Amina Owner",
            representativeName: "Rana Representative",
            legalBusinessName: "DeliveryWays Kitchen GmbH",
            taxNumber: "VAT-123",
            businessAddress: {
              street: "Musterstraße 12",
              shopNumber: "Shop 7",
              state: "Berlin",
              city: "Berlin",
              country: "Germany",
            },
            contractText: "Legal terms",
          },
        },
      }),
    ).toEqual({
      restaurantId: "restaurant-1",
      ownerName: "Amina Owner",
      representativeName: "Rana Representative",
      legalBusinessName: "DeliveryWays Kitchen GmbH",
      taxNumber: "VAT-123",
      businessAddress: {
        street: "Musterstraße 12",
        shopNumber: "Shop 7",
        state: "Berlin",
        city: "Berlin",
        country: "Germany",
      },
      contractText: "Legal terms",
    });
  });

  it("uses the legal-profile restaurant endpoint", async () => {
    mockedHttpClient.get.mockResolvedValueOnce({ data: {} });

    await getLegalProfile("restaurant 1");

    expect(mockedHttpClient.get).toHaveBeenCalledWith(
      "/restaurants/restaurant%201/legal-profile",
    );
  });

  it("scopes reads to the currently selected restaurant", async () => {
    mockedHttpClient.get.mockResolvedValue({ data: {} });

    await getLegalProfile("restaurant-a");
    await getLegalProfile("restaurant-b");

    expect(mockedHttpClient.get).toHaveBeenNthCalledWith(
      1,
      "/restaurants/restaurant-a/legal-profile",
    );
    expect(mockedHttpClient.get).toHaveBeenNthCalledWith(
      2,
      "/restaurants/restaurant-b/legal-profile",
    );
  });

  it("patches legal profile payload", async () => {
    const payload = {
      ownerName: "Amina Owner",
      representativeName: "Rana Representative",
      legalBusinessName: "DeliveryWays Kitchen GmbH",
      taxNumber: "VAT-123",
      businessAddress: {
        street: "Musterstraße 12",
        shopNumber: null,
        state: "Berlin",
        city: "Berlin",
        country: "Germany",
      },
      contractText: "Legal terms",
    };
    mockedHttpClient.patch.mockResolvedValueOnce({ data: {} });

    await updateLegalProfile("restaurant-1", payload);

    expect(mockedHttpClient.patch).toHaveBeenCalledWith(
      "/restaurants/restaurant-1/legal-profile",
      payload,
    );
  });
});
