import { monthlyPayment, pct } from "./finance";

export type OwnershipInput = {
  price: number;
  downPaymentPct: number;
  ratePct: number;
  termYears: number;
  propertyTaxPct: number; // annual, as a percent of price
  homeInsuranceAnnual: number;
  floodInsuranceAnnual: number;
  windInsuranceAnnual: number;
  hoaMonthly: number;
  maintenancePct: number; // annual, as a percent of price
};

export type OwnershipResult = {
  cashDown: number;
  loanAmount: number;
  principalAndInterest: number;
  propertyTax: number;
  insurance: number;
  hoa: number;
  maintenance: number;
  totalMonthly: number;
  totalAnnual: number;
};

export function computeOwnership(i: OwnershipInput): OwnershipResult {
  const cashDown = pct(i.price, i.downPaymentPct);
  const loanAmount = Math.max(i.price - cashDown, 0);
  const principalAndInterest = monthlyPayment(loanAmount, i.ratePct, i.termYears);
  const propertyTax = pct(i.price, i.propertyTaxPct) / 12;
  const insurance = (i.homeInsuranceAnnual + i.floodInsuranceAnnual + i.windInsuranceAnnual) / 12;
  const hoa = i.hoaMonthly;
  const maintenance = pct(i.price, i.maintenancePct) / 12;
  const totalMonthly = principalAndInterest + propertyTax + insurance + hoa + maintenance;
  return {
    cashDown,
    loanAmount,
    principalAndInterest,
    propertyTax,
    insurance,
    hoa,
    maintenance,
    totalMonthly,
    totalAnnual: totalMonthly * 12,
  };
}
