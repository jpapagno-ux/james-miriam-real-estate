import { describe, expect, it } from "vitest";
import { monthlyPayment } from "@/lib/calculators/finance";
import { computeOwnership } from "@/lib/calculators/ownership";
import { computeSellerNet } from "@/lib/calculators/sellerNet";
import { computeInvestment } from "@/lib/calculators/investment";
import { computeIsland } from "@/lib/calculators/island";
import { exampleValues, tools } from "@/lib/calculators/definitions";

const ownership = {
  price: 1_000_000,
  downPaymentPct: 20,
  ratePct: 6,
  termYears: 30,
  propertyTaxPct: 1.2,
  homeInsuranceAnnual: 12_000,
  floodInsuranceAnnual: 2_400,
  windInsuranceAnnual: 0,
  hoaMonthly: 500,
  maintenancePct: 1,
};

describe("monthlyPayment", () => {
  it("matches the standard amortization result", () => {
    // $300,000 at 6% over 30 years is a textbook $1,798.65.
    expect(monthlyPayment(300_000, 6, 30)).toBeCloseTo(1798.65, 2);
  });
  it("handles a zero rate as straight division", () => {
    expect(monthlyPayment(360_000, 0, 30)).toBe(1000);
  });
  it("returns zero when there is nothing to borrow", () => {
    expect(monthlyPayment(0, 6, 30)).toBe(0);
    expect(monthlyPayment(100_000, 6, 0)).toBe(0);
  });
});

describe("home ownership cost", () => {
  const r = computeOwnership(ownership);
  it("splits price into cash and loan", () => {
    expect(r.cashDown).toBe(200_000);
    expect(r.loanAmount).toBe(800_000);
  });
  it("computes each monthly line", () => {
    expect(r.principalAndInterest).toBeCloseTo(4796.4, 1);
    expect(r.propertyTax).toBe(1000);
    expect(r.insurance).toBe(1200);
    expect(r.hoa).toBe(500);
    expect(r.maintenance).toBeCloseTo(833.33, 2);
  });
  it("totals to the sum of its lines", () => {
    const sum = r.principalAndInterest + r.propertyTax + r.insurance + r.hoa + r.maintenance;
    expect(r.totalMonthly).toBeCloseTo(sum, 8);
    expect(r.totalAnnual).toBeCloseTo(sum * 12, 6);
  });
  it("treats an all-cash purchase as no loan payment", () => {
    const cash = computeOwnership({ ...ownership, downPaymentPct: 100 });
    expect(cash.loanAmount).toBe(0);
    expect(cash.principalAndInterest).toBe(0);
  });
});

describe("seller net proceeds", () => {
  const input = {
    salePrice: 1_000_000,
    mortgagePayoff: 400_000,
    commissionPct: 5,
    docStampPer100: 0.7,
    titleAndClosingPct: 0.5,
    fixedClosingFees: 1500,
    proratedTaxesAndDues: 3000,
    repairsAndCredits: 5000,
  };
  const r = computeSellerNet(input);
  it("computes Florida deed stamps at $0.70 per $100", () => {
    expect(r.docStamps).toBeCloseTo(7000, 6);
  });
  it("charges a fraction of $100 as a full unit", () => {
    // Florida Department of Revenue example: $40,675 is 407 units, so $284.90.
    expect(computeSellerNet({ ...input, salePrice: 40_675 }).docStamps).toBeCloseTo(284.9, 6);
  });
  it("supports the Miami-Dade single-family rate", () => {
    expect(computeSellerNet({ ...input, docStampPer100: 0.6 }).docStamps).toBeCloseTo(6000, 6);
  });
  it("nets price less costs less payoff", () => {
    expect(r.commission).toBe(50_000);
    expect(r.titleAndClosing).toBe(5000);
    expect(r.otherCosts).toBe(9500);
    expect(r.totalSellingCosts).toBeCloseTo(71_500, 6);
    expect(r.netBeforePayoff).toBeCloseTo(928_500, 6);
    expect(r.netProceeds).toBeCloseTo(528_500, 6);
    expect(r.costsAsPctOfPrice).toBeCloseTo(7.15, 6);
  });
  it("does not divide by a zero price", () => {
    expect(computeSellerNet({ ...input, salePrice: 0 }).costsAsPctOfPrice).toBeNull();
  });
});

describe("investment return", () => {
  const input = {
    price: 1_000_000,
    downPaymentPct: 25,
    ratePct: 6,
    termYears: 30,
    closingCostPct: 2,
    initialImprovements: 10_000,
    monthlyRent: 8000,
    vacancyPct: 5,
    propertyTaxAnnual: 15_000,
    insuranceAnnual: 9000,
    hoaMonthly: 0,
    managementPct: 8,
    maintenancePct: 5,
    otherAnnual: 1200,
  };
  const r = computeInvestment(input);
  it("builds net operating income from rent and costs", () => {
    expect(r.grossScheduledIncome).toBe(96_000);
    expect(r.effectiveGrossIncome).toBe(91_200);
    expect(r.operatingExpenses).toBeCloseTo(15_000 + 9000 + 7296 + 4560 + 1200, 6);
    expect(r.netOperatingIncome).toBeCloseTo(54_144, 6);
  });
  it("derives the return measures", () => {
    expect(r.cashInvested).toBe(280_000);
    expect(r.capRatePct).toBeCloseTo(5.4144, 4);
    expect(r.annualDebtService).toBeCloseTo(monthlyPayment(750_000, 6, 30) * 12, 6);
    expect(r.annualCashFlow).toBeCloseTo(54_144 - r.annualDebtService, 6);
    expect(r.cashOnCashPct).toBeCloseTo((r.annualCashFlow / 280_000) * 100, 6);
    expect(r.debtServiceCoverage).toBeCloseTo(54_144 / r.annualDebtService, 6);
    expect(r.grossRentMultiplier).toBeCloseTo(10.4167, 3);
  });
  it("reports no coverage ratio for an all-cash purchase", () => {
    const cash = computeInvestment({ ...input, downPaymentPct: 100 });
    expect(cash.annualDebtService).toBe(0);
    expect(cash.debtServiceCoverage).toBeNull();
  });
  it("reports no multiplier without rent", () => {
    expect(computeInvestment({ ...input, monthlyRent: 0 }).grossRentMultiplier).toBeNull();
  });
});

describe("island ownership cost", () => {
  const r = computeIsland({
    ...ownership,
    boatOrFerryAnnual: 6000,
    dockageAnnual: 6000,
    clubDuesAnnual: 12_000,
    freightAndBargeAnnual: 2400,
    caretakerAnnual: 6000,
    utilitiesAnnual: 2400,
    cartAndStorageAnnual: 1200,
  });
  it("adds island costs on top of ordinary ownership", () => {
    expect(r.islandAnnual).toBe(36_000);
    expect(r.islandMonthly).toBe(3000);
    expect(r.totalMonthly).toBeCloseTo(r.base.totalMonthly + 3000, 8);
    expect(r.totalAnnual).toBeCloseTo(r.base.totalAnnual + 36_000, 6);
  });
  it("reports the island share of the total", () => {
    expect(r.islandSharePct).toBeCloseTo((36_000 / r.totalAnnual) * 100, 8);
  });
});

describe("tool definitions", () => {
  it("publishes exactly the four charter tools", () => {
    expect(tools.map((t) => t.slug)).toEqual([
      "home-ownership-cost",
      "seller-net-proceeds",
      "investment-return",
      "island-ownership-cost",
    ]);
  });
  it("gives every field a unique key and a finite example", () => {
    for (const t of tools) {
      const keys = t.fields.map((f) => f.key);
      expect(new Set(keys).size, t.slug).toBe(keys.length);
      for (const f of t.fields) expect(Number.isFinite(f.example), `${t.slug}.${f.key}`).toBe(true);
    }
  });
  it("is deterministic: the same inputs give the same result", () => {
    for (const t of tools) {
      const values = exampleValues(t);
      expect(t.compute(values)).toEqual(t.compute(values));
    }
  });
  it("survives empty and partial input without NaN", () => {
    for (const t of tools) {
      const r = t.compute({});
      for (const row of [r.headline, ...r.rows]) {
        expect(row.value === null || Number.isFinite(row.value), `${t.slug}: ${row.label}`).toBe(true);
      }
    }
  });
});
