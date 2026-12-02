export type DealTotalSource = {
  dealTotal?: number | null;
  lineTotal?: number | null;
};

export const getCanonicalDealTotal = ({
  dealTotal,
  lineTotal,
}: DealTotalSource): number | undefined => {
  if (typeof dealTotal === "number" && Number.isFinite(dealTotal)) {
    return dealTotal;
  }

  if (typeof lineTotal === "number" && Number.isFinite(lineTotal)) {
    return lineTotal;
  }

  return undefined;
};
