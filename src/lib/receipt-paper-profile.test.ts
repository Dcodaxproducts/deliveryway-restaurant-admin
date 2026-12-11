import { describe, expect, it } from "vitest";

import {
  RECEIPT_PAPER_PROFILES,
  resolveReceiptPaperProfile,
} from "@/lib/receipt-paper-profile";

describe("receipt paper profiles", () => {
  it.each([
    ["58MM", 58, 50, 32],
    ["80MM", 80, 72, 48],
    ["A5", 148, 132, 80],
    ["A4", 210, 190, 112],
  ] as const)("maps %s dimensions and columns", (id, width, content, columns) => {
    expect(RECEIPT_PAPER_PROFILES[id]).toMatchObject({
      id,
      paperWidthMm: width,
      contentWidthMm: content,
      columns,
    });
  });

  it("falls back safely to the legacy 80 mm profile", () => {
    expect(resolveReceiptPaperProfile("ROLL")).toBe(
      RECEIPT_PAPER_PROFILES["80MM"],
    );
  });
});
