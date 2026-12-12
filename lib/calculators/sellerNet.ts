import { pct } from "./finance";

export type SellerNetInput = {
  salePrice: number;
  mortgagePayoff: number;
  commissionPct: number;
  docStampPer100: number; // deed documentary stamp tax, dollars per $100 of price
  titleAndClosingPct: number;
  fixedClosingFees: number;
  proratedTaxesAndDues: number;
  repairsAndCredits: number;
};

export type SellerNetResult = {
  commission: number;
  docStamps: number;
  titleAndClosing: number;
  otherCosts: number;
  totalSellingCosts: number;
  netBeforePayoff: number;
  netProceeds: number;
  costsAsPctOfPrice: number | null;
};

export function computeSellerNet(i: SellerNetInput): SellerNetResult {
  const commission = pct(i.salePrice, i.commissionPct);
  // The deed tax is charged on each $100 of price or fraction of $100.
  const docStamps = Math.ceil(i.salePrice / 100) * i.docStampPer100;
  const titleAndClosing = pct(i.salePrice, i.titleAndClosingPct);
  const otherCosts = i.fixedClosingFees + i.proratedTaxesAndDues + i.repairsAndCredits;
  const totalSellingCosts = commission + docStamps + titleAndClosing + otherCosts;
  const netBeforePayoff = i.salePrice - totalSellingCosts;
  return {
    commission,
    docStamps,
    titleAndClosing,
    otherCosts,
    totalSellingCosts,
    netBeforePayoff,
    netProceeds: netBeforePayoff - i.mortgagePayoff,
    costsAsPctOfPrice: i.salePrice === 0 ? null : (totalSellingCosts / i.salePrice) * 100,
  };
}
