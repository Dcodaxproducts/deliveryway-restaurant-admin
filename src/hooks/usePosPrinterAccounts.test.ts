import { describe, expect, it } from "vitest";
import {
  getPosPrinterAccountsQueryOptions,
  posPrinterAccountKeys,
} from "@/hooks/usePosPrinterAccounts";

describe("POS printer account query isolation", () => {
  it("uses a distinct cache branch for every selected restaurant", () => {
    expect(posPrinterAccountKeys.list("restaurant-1")).not.toEqual(
      posPrinterAccountKeys.list("restaurant-2"),
    );
  });

  it("continues pagination only when the server supplies a scoped cursor", () => {
    const options = getPosPrinterAccountsQueryOptions("restaurant-1");
    const getNextPageParam = options.getNextPageParam;
    expect(getNextPageParam?.(
      { accounts: [], hasMore: true, nextCursor: "printer-20" },
      [],
      undefined,
      [],
    )).toBe("printer-20");
    expect(getNextPageParam?.(
      { accounts: [], hasMore: false, nextCursor: null },
      [],
      undefined,
      [],
    )).toBeUndefined();
  });
});
