import { describe, expect, it } from "vitest";

import { getCanonicalDealTotal } from "./order-deal-total";

describe("getCanonicalDealTotal", () => {
  it("prefers the API charged deal total over the stale base line total", () => {
    expect(getCanonicalDealTotal({ dealTotal: 35.4, lineTotal: 24.9 })).toBe(35.4);
  });

  it("falls back only to the API line total and never rebuilds totals from components", () => {
    expect(getCanonicalDealTotal({ lineTotal: 24.9 })).toBe(24.9);
    expect(getCanonicalDealTotal({})).toBeUndefined();
  });
});
