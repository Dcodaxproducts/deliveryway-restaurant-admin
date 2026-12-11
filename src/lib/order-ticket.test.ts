import { describe, expect, it } from "vitest";

import {
  buildOrderTicketEscPos,
  buildOrderTicketHtml,
  getEscPosDisplayWidth,
  normalizeOrderTicket,
} from "@/lib/order-ticket";

describe("order ticket", () => {
  it("normalizes order details and escapes customer-provided content", () => {
    const ticket = normalizeOrderTicket({
      id: "order-12345678",
      orderNumber: "AC-42",
      customer: { fullName: "Ada <script>", phone: "123" },
      customerNote: "No <onions>",
      totalAmount: 12.5,
      currency: "EUR",
      items: [
        {
          menuItemName: "Pizza & Pasta",
          variationName: "Large",
          quantity: 2,
          snapshotModifiers: [{ name: "Cheese", quantity: 1 }],
        },
      ],
    });

    const html = buildOrderTicketHtml(ticket, "58MM");

    expect(html).toContain("width:50mm");
    expect(html).toContain("Ada &lt;script&gt;");
    expect(html).toContain("Pizza &amp; Pasta");
    expect(html).toContain("No &lt;onions&gt;");
    expect(html).not.toContain("<script>");
  });

  it("prints complete order, modifier, scheduling, fee, and payment details", () => {
    const ticket = normalizeOrderTicket({
      id: "order-complete",
      orderType: "DELIVERY",
      createdAt: "2026-08-07T10:00:00.000Z",
      orderTime: "2026-08-08T18:30:00.000Z",
      isScheduled: true,
      customer: {
        fullName: "Ada Lovelace",
        email: "anna.mueller@beispiel.de",
        phone: "+49 123",
      },
      deliveryAddress: {
        street: "Musterstraße 1",
        postalCode: "10115",
        city: "Berlin",
        country: "DE",
      },
      customerNote: "Ring the bell",
      paymentMethod: "COD",
      subtotal: 20,
      taxAmount: 1.4,
      deliveryFee: 2.5,
      serviceChargeAmount: 1,
      tipAmount: 2,
      discountAmount: 1,
      loyaltyDiscountAmount: 0.5,
      walletAppliedAmount: 0,
      totalAmount: 25.4,
      currency: "EUR",
      items: [
        {
          menuItemName: "Pizza",
          variationName: "Large",
          quantity: 1,
          lineTotal: 20,
          note: "No onions",
          snapshotModifiers: {
            modifiers: [{ name: "Extra cheese", quantity: 2 }],
          },
        },
      ],
    });

    const html = buildOrderTicketHtml(ticket, "80MM");

    expect(html).toContain("anna.mueller@beispiel.de");
    expect(html).toContain("Musterstraße 1, 10115 Berlin, DE");
    expect(html).toContain("Extra cheese × 2");
    expect(html).toContain("Special instructions: No onions");
    expect(html).toContain("Delivery fee:");
    expect(html).toContain("Service charge:");
    expect(html).toContain("Payment method:</strong> BAR");
    expect(html).toContain("Ring the bell");
    expect(html).toContain("PRE-ORDER / VORBESTELLUNG");
    expect(html).toContain("25,40 EUR");
    expect(html).not.toContain("Wallet applied:");
    expect(html).not.toContain("Tax:");
    expect(html).not.toContain("Not scheduled");
  });

  it("prints the applied coupon code next to its discount", () => {
    const ticket = normalizeOrderTicket({
      id: "coupon-order",
      coupon: { id: "coupon-1", code: " SAVE10 ", title: "Ten off" },
      discountAmount: 10,
      items: [],
    });

    expect(ticket.couponCode).toBe("SAVE10");
    expect(buildOrderTicketHtml(ticket, "80MM")).toContain("Coupon SAVE10:");
    expect(buildOrderTicketEscPos(ticket, "80MM")).toContain("Coupon SAVE10:");
  });

  it("does not print a coupon code without a positive discount", () => {
    const ticket = normalizeOrderTicket({
      id: "invalid-coupon-order",
      coupon: { code: "STALE" },
      discountAmount: 0,
      items: [],
    });

    expect(ticket.couponCode).toBeUndefined();
    expect(buildOrderTicketHtml(ticket, "80MM")).not.toContain("STALE");
  });

  it("removes the synthetic Customer surname", () => {
    const ticket = normalizeOrderTicket({
      id: "guest-order",
      customer: { fullName: "Max Customer" },
      items: [],
    });

    expect(ticket.customerName).toBe("Max");
  });

  it("prints supplied walk-in name and phone on the receipt", () => {
    const ticket = normalizeOrderTicket({
      id: "walk-in-order",
      customer: { fullName: "Max Mustermann", phone: "+49 123456789" },
      items: [],
    });
    const html = buildOrderTicketHtml(ticket, "80MM");

    expect(ticket).toMatchObject({
      customerName: "Max Mustermann",
      customerPhone: "+49 123456789",
    });
    expect(html).toContain("Max Mustermann");
    expect(html).toContain("+49 123456789");
  });

  it("marks immediate tickets as ASAP", () => {
    const html = buildOrderTicketHtml(
      { id: "order-immediate", isScheduled: false, items: [] },
      "80MM",
    );

    expect(html).toContain("ASAP / SOFORT");
    expect(html).not.toContain("PRE-ORDER / VORBESTELLUNG");
  });

  it("prints grouped deal items as deal components", () => {
    const ticket = normalizeOrderTicket({
      id: "deal-order",
      items: [{ menuItemName: "Ignored raw item", quantity: 1 }],
      displayItems: [
        {
          type: "DEAL",
          dealId: "deal-1",
          dealName: "Family Deal",
          quantity: 2,
          dealTotal: 29.9,
          items: [
            {
              menuItemName: "Pizza",
              quantity: 2,
              snapshotModifiers: {
                modifiers: [
                  {
                    name: "Extra cheese",
                    quantity: 1,
                    unitPrice: 1.5,
                    chargedQuantity: 1,
                  },
                ],
              },
            },
            { menuItemName: "Cola", quantity: 2 },
          ],
        },
      ],
    });

    expect(ticket.items).toEqual([
      expect.objectContaining({
        name: "Family Deal",
        dealLabel: "Family Deal",
        dealQuantity: 2,
        dealTotal: 29.9,
        includedItems: [
          expect.objectContaining({ name: "Pizza", lineTotal: undefined }),
          expect.objectContaining({ name: "Cola", lineTotal: undefined }),
        ],
      }),
    ]);
    const html = buildOrderTicketHtml(ticket, "80MM");
    const escPos = buildOrderTicketEscPos(ticket, "80MM");
    expect(html).toContain("DEAL: 2 × Family Deal");
    expect(html).toContain("29,90");
    expect(html).toContain("Aufpreis / surcharge +3,00");
    expect(html).not.toContain("undefined");
    expect(escPos).toContain("DEAL: 2 x Family Deal");
    expect(escPos).toContain("surcharge +3,00");
  });

  it("prefers an explicit package name over the deal identifier", () => {
    const ticket = normalizeOrderTicket({
      id: "named-deal-order",
      displayItems: [
        {
          type: "DEAL",
          dealId: "deal-1",
          dealName: "Family Package",
          items: [{ menuItemName: "Pizza", quantity: 1 }],
        },
      ],
    });

    expect(ticket.items[0]).toEqual(
      expect.objectContaining({
        name: "Family Package",
        dealLabel: "Family Package",
        legacyDealSnapshot: true,
      }),
    );
  });

  it("prints resolved package names and falls back safely for legacy package ids", () => {
    const named = normalizeOrderTicket({
      id: "named-package-order",
      displayItems: [
        {
          type: "DEAL",
          packageId: "package-1",
          packageName: "Lunch Package",
          items: [{ menuItemName: "Soup", quantity: 1 }],
        },
      ],
    });
    const legacy = normalizeOrderTicket({
      id: "legacy-package-order",
      displayItems: [
        {
          type: "DEAL",
          packageId: "legacy-package",
          items: [{ menuItemName: "Soup", quantity: 1 }],
        },
      ],
    });

    expect(named.items[0]?.dealLabel).toBe("Lunch Package");
    expect(legacy.items[0]?.dealLabel).toBe("Deal legacy-package");
  });

  it.each([
    ["A4", "190mm"],
    ["A5", "132mm"],
    ["80MM", "72mm"],
    ["58MM", "50mm"],
  ] as const)("renders %s content width", (paperSize, width) => {
    const html = buildOrderTicketHtml({ id: "order-1", items: [] }, paperSize);

    expect(html).toContain(`width:${width}`);
    expect(html).toContain(`width:${width};margin:0;padding:0`);
    expect(html).not.toContain("padding-right:");
    expect(html).toContain("overflow-wrap:anywhere");
  });
  it.each(["58MM", "80MM"] as const)(
    "keeps multiple deals and a repeated standalone item distinct on %s",
    (paperSize) => {
      const ticket = normalizeOrderTicket({
        id: "mixed-deals",
        currency: "EUR",
        subtotal: 31,
        deliveryFee: 3,
        tipAmount: 2,
        discountAmount: 1,
        totalAmount: 35,
        displayItems: [
          {
            type: "DEAL",
            dealId: "deal-a",
            dealName: "Pizza Menü",
            quantity: 1,
            dealTotal: 12,
            items: [
              {
                menuItemName: "Pizza",
                quantity: 1,
                lineTotal: 10,
                snapshotModifiers: {
                  modifiers: [
                    {
                      name: "Oliven",
                      quantity: 1,
                      unitPrice: 0,
                      chargedQuantity: 0,
                      includedQuantity: 1,
                    },
                  ],
                },
              },
            ],
          },
          {
            type: "ITEM",
            menuItemName: "Pizza",
            quantity: 1,
            lineTotal: 9,
          },
          {
            type: "DEAL",
            dealId: "deal-b",
            dealName: "Burger Menü",
            quantity: 2,
            dealTotal: 10,
            items: [{ menuItemName: "Burger", quantity: 2, lineTotal: 10 }],
          },
        ],
      });

      const html = buildOrderTicketHtml(ticket, paperSize);
      const escPos = buildOrderTicketEscPos(ticket, paperSize);
      expect(html.match(/DEAL:/g)).toHaveLength(2);
      expect(html).toContain("inklusive / included");
      expect(html).toContain("Delivery fee");
      expect(html).toContain("Tip");
      expect(html).toContain("Discount");
      expect(escPos.match(/DEAL:/g)).toHaveLength(2);
      expect(escPos).toContain("included");
    },
  );
});

describe("buildOrderTicketEscPos", () => {
  it("measures graphemes and wide glyphs by display width", () => {
    expect(getEscPosDisplayWidth("e\u0301")).toBe(1);
    expect(getEscPosDisplayWidth("中文")).toBe(4);
    expect(getEscPosDisplayWidth("👨‍👩‍👧‍👦")).toBe(2);
  });

  it("builds a complete 58 mm native ticket", () => {
    const output = buildOrderTicketEscPos(
      {
        id: "order-12345678",
        orderNumber: "42",
        customerName: "Jörg Weiß",
        paymentMethod: "PAYPAL",
        subtotal: 10,
        taxAmount: 2,
        totalAmount: 12.5,
        currency: "EUR",
        items: [
          {
            name: "Döner",
            quantity: 1,
            modifiers: [{ name: "Käse", quantity: 1 }],
          },
        ],
      },
      "58MM",
    );

    expect(output).toContain("\x1b@");
    expect(output).toContain("Order / Bestellung 42");
    expect(output).toContain("Jörg Weiß");
    expect(output).toContain("1 x Döner");
    expect(output).toContain("+ Käse x 1");
    expect(output).toContain("TOTAL:");
    expect(output).toContain("Payment method: Online bezahlt");
    expect(output).not.toContain("Tax:");
    expect(output).toContain("\x1dV\x00");
  });
});
