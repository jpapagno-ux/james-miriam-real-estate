import { monthlyPayment, pct, ratio } from "./finance";

export type InvestmentInput = {
  price: number;
  downPaymentPct: number;
  ratePct: number;
  termYears: number;
  closingCostPct: number;
  initialImprovements: number;
  monthlyRent: number;
  vacancyPct: number;
  propertyTaxAnnual: number;
  insuranceAnnual: number;
  hoaMonthly: number;
  managementPct: number; // percent of collected rent
  maintenancePct: number; // percent of collected rent
  otherAnnual: number;
};

export type InvestmentResult = {
  cashInvested: number;
  loanAmount: number;
  grossScheduledIncome: number;
  effectiveGrossIncome: number;
  operatingExpenses: number;
  netOperatingIncome: number;
  annualDebtService: number;
  annualCashFlow: number;
  capRatePct: number | null;
  cashOnCashPct: number | null;
  debtServiceCoverage: number | null;
  grossRentMultiplier: number | null;
};

export function computeInvestment(i: InvestmentInput): InvestmentResult {
  const down = pct(i.price, i.downPaymentPct);
  const loanAmount = Math.max(i.price - down, 0);
  const cashInvested = down + pct(i.price, i.closingCostPct) + i.initialImprovements;

  const grossScheduledIncome = i.monthlyRent * 12;
  const effectiveGrossIncome = grossScheduledIncome - pct(grossScheduledIncome, i.vacancyPct);
  const operatingExpenses =
    i.propertyTaxAnnual +
    i.insuranceAnnual +
    i.hoaMonthly * 12 +
    pct(effectiveGrossIncome, i.managementPct) +
    pct(effectiveGrossIncome, i.maintenancePct) +
    i.otherAnnual;
  const netOperatingIncome = effectiveGrossIncome - operatingExpenses;
  const annualDebtService = monthlyPayment(loanAmount, i.ratePct, i.termYears) * 12;
  const annualCashFlow = netOperatingIncome - annualDebtService;

  const cap = ratio(netOperatingIncome, i.price);
  const coc = ratio(annualCashFlow, cashInvested);
  return {
    cashInvested,
    loanAmount,
    grossScheduledIncome,
    effectiveGrossIncome,
    operatingExpenses,
    netOperatingIncome,
    annualDebtService,
    annualCashFlow,
    capRatePct: cap === null ? null : cap * 100,
    cashOnCashPct: coc === null ? null : coc * 100,
    debtServiceCoverage: ratio(netOperatingIncome, annualDebtService),
    grossRentMultiplier: ratio(i.price, grossScheduledIncome),
  };
}
