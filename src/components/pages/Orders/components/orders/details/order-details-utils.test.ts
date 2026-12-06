import { describe, expect, it } from "vitest";

import {
  formatDeliveryAddress,
  formatPaymentMethod,
  getMapsUrl,
  getOrderAddressPreview,
  getSelectedPaymentMethod,
} from "@/components/pages/Orders/components/orders/details/order-details-utils";

describe("order details utils", () => {
  it("uses localized payment method labels when provided", () => {
    expect(formatPaymentMethod("COD", { COD: "Barzahlung" })).toBe(
      "Barzahlung"
    );
  });

  it("prefers selected payment option over legacy paymentMethod", () => {
    expect(
      getSelectedPaymentMethod({
        paymentMethod: "COD",
        paymentOptions: { selected: "PAYPAL" },
      })
    ).toBe("PAYPAL");
  });

  it("formats known and unknown payment methods", () => {
    expect(formatPaymentMethod("PAYPAL")).toBe("PayPal");
    expect(formatPaymentMethod("STRIPE")).toBe("Stripe online payment");
    expect(formatPaymentMethod("CARD_ON_DELIVERY")).toBe("Card on delivery");
    expect(formatPaymentMethod("BANK_TRANSFER")).toBe("Bank transfer");
    expect(formatPaymentMethod("CUSTOM_GATEWAY")).toBe("Custom Gateway");
  });

  it("formats the structured delivery address in customer-entered order", () => {
    expect(
      formatDeliveryAddress({
        street: "Musterstraße",
        area: "Mitte",
        postalCode: "10115",
        city: "Berlin",
        state: "Berlin",
        country: "Deutschland",
      })
    ).toBe("Musterstraße, 10115 Berlin\nMitte, Deutschland");
  });

  it("places house number between street and postal code", () => {
    expect(
      formatDeliveryAddress({
        street: "Musterstraße",
        houseNumber: "12",
        postalCode: "10115",
        city: "Berlin",
        state: "Berlin",
        country: "Deutschland",
      })
    ).toBe("Musterstraße 12, 10115 Berlin\nDeutschland");
  });

  it("orders structured address as street, shop number, postal code, city, then remaining parts", () => {
    expect(
      formatDeliveryAddress({
        address: "Hintereingang",
        street: "Musterstraße",
        shopNumber: "7",
        postalCode: "20095",
        city: "Hamburg",
        area: "Altstadt",
        state: "Hamburg",
        country: "Deutschland",
      })
    ).toBe(
      "Musterstraße 7, 20095 Hamburg\nAltstadt, Deutschland, Hintereingang",
    );
  });

  it("formats a German delivery address without commas inside address pairs", () => {
    expect(
      formatDeliveryAddress({
        street: "Herwarthstr.",
        houseNumber: "44",
        postalCode: "45476",
        city: "Mülheim an der Ruhr",
        state: "Nordrhein-Westfalen",
        country: "Deutschland",
      })
    ).toBe(
      "Herwarthstr. 44, 45476 Mülheim an der Ruhr\nNordrhein-Westfalen, Deutschland"
    );
  });

  it("uses legacy address text when present", () => {
    expect(formatDeliveryAddress({ address: "Empfang, Musterstraße" })).toBe(
      "Empfang, Musterstraße"
    );
  });

  it("builds a maps url only when coordinates are available", () => {
    expect(getMapsUrl({ lat: 52.52, lng: 13.405 })).toBe(
      "https://www.google.com/maps?q=52.52,13.405"
    );
    expect(getMapsUrl({ street: "No coordinates" })).toBeNull();
  });

  it("shows dine in instead of takeaway in the address column", () => {
    expect(
      getOrderAddressPreview(
        {
          orderType: "DINE_IN",
          branch: { name: "Bistro am Markt" },
        },
        {
          addressPending: "Address pending",
          dineIn: "Dine in",
          noBranch: "No branch",
          takeawayOrder: "Takeaway Order",
        }
      )
    ).toEqual({
      primary: "Dine in",
      secondary: "Bistro am Markt",
      full: "Bistro am Markt",
    });
  });
});
