import type { PrintingPaperSize } from "@/services/printing";

export type ReceiptPaperProfile = {
  id: PrintingPaperSize;
  paperWidthMm: number;
  paperHeightMm?: number;
  contentWidthMm: number;
  marginMm: number;
  columns: number;
  fontSizePx: number;
};

export const RECEIPT_PAPER_PROFILES: Record<PrintingPaperSize, ReceiptPaperProfile> = {
  "58MM": { id: "58MM", paperWidthMm: 58, contentWidthMm: 50, marginMm: 4, columns: 32, fontSizePx: 12 },
  "80MM": { id: "80MM", paperWidthMm: 80, contentWidthMm: 72, marginMm: 4, columns: 48, fontSizePx: 12 },
  A5: { id: "A5", paperWidthMm: 148, paperHeightMm: 210, contentWidthMm: 132, marginMm: 8, columns: 80, fontSizePx: 14 },
  A4: { id: "A4", paperWidthMm: 210, paperHeightMm: 297, contentWidthMm: 190, marginMm: 10, columns: 112, fontSizePx: 15 },
};

export const resolveReceiptPaperProfile = (paperSize: unknown): ReceiptPaperProfile => {
  if (typeof paperSize === "string" && paperSize in RECEIPT_PAPER_PROFILES) {
    return RECEIPT_PAPER_PROFILES[paperSize as PrintingPaperSize];
  }
  return RECEIPT_PAPER_PROFILES["80MM"];
};
