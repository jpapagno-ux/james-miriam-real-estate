import { clean } from "./finance";
import { computeOwnership } from "./ownership";
import { computeSellerNet } from "./sellerNet";
import { computeInvestment } from "./investment";
import { computeIsland } from "./island";

export type Unit = "currency" | "percent" | "years" | "perHundred";
export type Format = "currency" | "percent" | "ratio" | "multiple";

export type Field = {
  key: string;
  label: string;
  unit: Unit;
  example: number; // an illustrative starting figure, never a quote or a market statistic
  group: string;
  help?: string;
};

export type Row = { label: string; value: number | null; format: Format; strong?: boolean };

export type ToolResult = { headline: Row; rows: Row[] };

export type ToolDefinition = {
  slug: string;
  title: string;
  question: string;
  answer: string; // the direct, two-to-three sentence answer that opens the page
  fields: Field[];
  compute: (values: Record<string, number>) => ToolResult;
  notes: string[];
};

const v = (values: Record<string, number>, key: string) => clean(values[key]);

const financingFields = (group: string): Field[] => [
  { key: "price", label: "Purchase price", unit: "currency", example: 2500000, group },
  { key: "downPaymentPct", label: "Down payment", unit: "percent", example: 30, group },
  {
    key: "ratePct",
    label: "Interest rate",
    unit: "percent",
    example: 6.5,
    group,
    help: "Enter the rate from your own lender’s written quote. The starting figure is an example, not an offer or a current market rate.",
  },
  { key: "termYears", label: "Loan term", unit: "years", example: 30, group },
];

const carryingFields = (group: string): Field[] => [
  {
    key: "propertyTaxPct",
    label: "Property tax, per year",
    unit: "percent",
    example: 1.5,
    group,
    help: "As a percent of the purchase price. Florida reassesses a home after a sale, so the seller’s tax bill is not a guide to yours.",
  },
  { key: "homeInsuranceAnnual", label: "Homeowners insurance, per year", unit: "currency", example: 18000, group },
  { key: "floodInsuranceAnnual", label: "Flood insurance, per year", unit: "currency", example: 6000, group },
  {
    key: "windInsuranceAnnual",
    label: "Separate wind policy, per year",
    unit: "currency",
    example: 0,
    group,
    help: "Leave at zero if wind is included in the homeowners policy.",
  },
  { key: "hoaMonthly", label: "Association dues, per month", unit: "currency", example: 0, group },
  {
    key: "maintenancePct",
    label: "Maintenance reserve, per year",
    unit: "percent",
    example: 1,
    group,
    help: "As a percent of the purchase price. Waterfront and salt-air homes usually need more.",
  },
];

const ownershipInput = (x: Record<string, number>) => ({
  price: v(x, "price"),
  downPaymentPct: v(x, "downPaymentPct"),
  ratePct: v(x, "ratePct"),
  termYears: v(x, "termYears"),
  propertyTaxPct: v(x, "propertyTaxPct"),
  homeInsuranceAnnual: v(x, "homeInsuranceAnnual"),
  floodInsuranceAnnual: v(x, "floodInsuranceAnnual"),
  windInsuranceAnnual: v(x, "windInsuranceAnnual"),
  hoaMonthly: v(x, "hoaMonthly"),
  maintenancePct: v(x, "maintenancePct"),
});

export const tools: ToolDefinition[] = [
  {
    slug: "home-ownership-cost",
    title: "Home Ownership Cost",
    question: "What does it cost each month to own this home?",
    answer:
      "The monthly cost of owning a home is the loan payment plus property tax, insurance, association dues and a maintenance reserve. In coastal Florida, insurance and maintenance often matter as much as the interest rate. Enter your own figures to see the full monthly and yearly cost.",
    fields: [...financingFields("Purchase and financing"), ...carryingFields("Carrying costs")],
    compute: (x) => {
      const r = computeOwnership(ownershipInput(x));
      return {
        headline: { label: "Total cost per month", value: r.totalMonthly, format: "currency", strong: true },
        rows: [
          { label: "Principal and interest", value: r.principalAndInterest, format: "currency" },
          { label: "Property tax", value: r.propertyTax, format: "currency" },
          { label: "Insurance", value: r.insurance, format: "currency" },
          { label: "Association dues", value: r.hoa, format: "currency" },
          { label: "Maintenance reserve", value: r.maintenance, format: "currency" },
          { label: "Total cost per year", value: r.totalAnnual, format: "currency", strong: true },
          { label: "Cash down payment", value: r.cashDown, format: "currency" },
          { label: "Loan amount", value: r.loanAmount, format: "currency" },
        ],
      };
    },
    notes: [
      "Closing costs, furnishings and income tax effects are not included.",
      "The loan payment assumes a fixed rate and level monthly payments over the full term.",
    ],
  },
  {
    slug: "seller-net-proceeds",
    title: "Seller Net Proceeds",
    question: "What will I walk away with after selling?",
    answer:
      "Net proceeds are the sale price minus selling costs and the loan payoff. In Florida the main selling costs are brokerage compensation, the documentary stamp tax on the deed, and title and closing charges. Enter your own figures to see an estimate before you decide on a price.",
    fields: [
      { key: "salePrice", label: "Sale price", unit: "currency", example: 2500000, group: "Sale" },
      { key: "mortgagePayoff", label: "Mortgage payoff", unit: "currency", example: 900000, group: "Sale" },
      {
        key: "commissionPct",
        label: "Brokerage compensation",
        unit: "percent",
        example: 5,
        group: "Selling costs",
        help: "Compensation is not set by law and is fully negotiable. The starting figure is an example only.",
      },
      {
        key: "docStampPer100",
        label: "Deed documentary stamp tax, per $100",
        unit: "perHundred",
        example: 0.7,
        group: "Selling costs",
        help: "Florida charges $0.70 per $100 of price in every county except Miami-Dade, where the rate is $0.60 per $100 with a $0.45 surtax on property that is not a single-family home. Who pays is set by the contract; confirm with your closing agent.",
      },
      {
        key: "titleAndClosingPct",
        label: "Title and closing charges",
        unit: "percent",
        example: 0.5,
        group: "Selling costs",
        help: "Which party pays for title insurance varies by county custom and contract.",
      },
      { key: "fixedClosingFees", label: "Fixed fees (estoppel, recording, courier)", unit: "currency", example: 1500, group: "Selling costs" },
      { key: "proratedTaxesAndDues", label: "Prorated taxes and dues owed at closing", unit: "currency", example: 0, group: "Selling costs" },
      { key: "repairsAndCredits", label: "Repairs and buyer credits", unit: "currency", example: 0, group: "Selling costs" },
    ],
    compute: (x) => {
      const r = computeSellerNet({
        salePrice: v(x, "salePrice"),
        mortgagePayoff: v(x, "mortgagePayoff"),
        commissionPct: v(x, "commissionPct"),
        docStampPer100: v(x, "docStampPer100"),
        titleAndClosingPct: v(x, "titleAndClosingPct"),
        fixedClosingFees: v(x, "fixedClosingFees"),
        proratedTaxesAndDues: v(x, "proratedTaxesAndDues"),
        repairsAndCredits: v(x, "repairsAndCredits"),
      });
      return {
        headline: { label: "Estimated net proceeds", value: r.netProceeds, format: "currency", strong: true },
        rows: [
          { label: "Brokerage compensation", value: r.commission, format: "currency" },
          { label: "Documentary stamp tax", value: r.docStamps, format: "currency" },
          { label: "Title and closing charges", value: r.titleAndClosing, format: "currency" },
          { label: "Other costs", value: r.otherCosts, format: "currency" },
          { label: "Total selling costs", value: r.totalSellingCosts, format: "currency", strong: true },
          { label: "Selling costs as a share of price", value: r.costsAsPctOfPrice, format: "percent" },
          { label: "Proceeds before loan payoff", value: r.netBeforePayoff, format: "currency" },
        ],
      };
    },
    notes: [
      "Income and capital gains tax are not included. Speak with your tax advisor.",
      "A second mortgage, liens or a prepayment charge would reduce the result further.",
    ],
  },
  {
    slug: "investment-return",
    title: "Investment Return",
    question: "What return does this property produce?",
    answer:
      "A rental property’s return starts with net operating income: rent collected minus operating costs, before any loan payment. From that come the cap rate, the cash flow after debt service, and the cash-on-cash return on the money you put in. Enter your own rent and cost figures to test a purchase.",
    fields: [
      ...financingFields("Purchase and financing"),
      { key: "closingCostPct", label: "Buyer closing costs", unit: "percent", example: 2, group: "Purchase and financing" },
      { key: "initialImprovements", label: "Initial improvements", unit: "currency", example: 0, group: "Purchase and financing" },
      { key: "monthlyRent", label: "Rent, per month", unit: "currency", example: 15000, group: "Income" },
      { key: "vacancyPct", label: "Vacancy and credit loss", unit: "percent", example: 6, group: "Income" },
      { key: "propertyTaxAnnual", label: "Property tax, per year", unit: "currency", example: 37500, group: "Operating costs" },
      { key: "insuranceAnnual", label: "Insurance, per year", unit: "currency", example: 24000, group: "Operating costs" },
      { key: "hoaMonthly", label: "Association dues, per month", unit: "currency", example: 0, group: "Operating costs" },
      { key: "managementPct", label: "Management, share of collected rent", unit: "percent", example: 8, group: "Operating costs" },
      { key: "maintenancePct", label: "Maintenance, share of collected rent", unit: "percent", example: 8, group: "Operating costs" },
      { key: "otherAnnual", label: "Other costs, per year", unit: "currency", example: 0, group: "Operating costs" },
    ],
    compute: (x) => {
      const r = computeInvestment({
        price: v(x, "price"),
        downPaymentPct: v(x, "downPaymentPct"),
        ratePct: v(x, "ratePct"),
        termYears: v(x, "termYears"),
        closingCostPct: v(x, "closingCostPct"),
        initialImprovements: v(x, "initialImprovements"),
        monthlyRent: v(x, "monthlyRent"),
        vacancyPct: v(x, "vacancyPct"),
        propertyTaxAnnual: v(x, "propertyTaxAnnual"),
        insuranceAnnual: v(x, "insuranceAnnual"),
        hoaMonthly: v(x, "hoaMonthly"),
        managementPct: v(x, "managementPct"),
        maintenancePct: v(x, "maintenancePct"),
        otherAnnual: v(x, "otherAnnual"),
      });
      return {
        headline: { label: "Cash flow per year, after debt service", value: r.annualCashFlow, format: "currency", strong: true },
        rows: [
          { label: "Rent collected after vacancy", value: r.effectiveGrossIncome, format: "currency" },
          { label: "Operating costs", value: r.operatingExpenses, format: "currency" },
          { label: "Net operating income", value: r.netOperatingIncome, format: "currency", strong: true },
          { label: "Debt service per year", value: r.annualDebtService, format: "currency" },
          { label: "Cap rate", value: r.capRatePct, format: "percent" },
          { label: "Cash-on-cash return", value: r.cashOnCashPct, format: "percent" },
          { label: "Debt service coverage", value: r.debtServiceCoverage, format: "ratio" },
          { label: "Gross rent multiplier", value: r.grossRentMultiplier, format: "multiple" },
          { label: "Cash invested", value: r.cashInvested, format: "currency" },
        ],
      };
    },
    notes: [
      "Appreciation, loan paydown, depreciation and income tax are not included.",
      "Short-term rental income depends on local rules and association documents, which vary by community.",
    ],
  },
  {
    slug: "island-ownership-cost",
    title: "Island Ownership Cost",
    question: "What does it really cost to own a home on an island?",
    answer:
      "An island home carries every ordinary ownership cost plus the cost of getting people and materials there. That means a boat or ferry, dockage, club or association dues, freight, and often a caretaker. Enter your own figures to see the island share of the yearly total.",
    fields: [
      ...financingFields("Purchase and financing"),
      ...carryingFields("Carrying costs"),
      { key: "boatOrFerryAnnual", label: "Boat running costs or ferry and water taxi, per year", unit: "currency", example: 12000, group: "Island costs" },
      { key: "dockageAnnual", label: "Dockage or slip, per year", unit: "currency", example: 9000, group: "Island costs" },
      {
        key: "clubDuesAnnual",
        label: "Island club or membership dues, per year",
        unit: "currency",
        example: 0,
        group: "Island costs",
        help: "Some private islands require club membership as a condition of ownership. Enter the dues from the club’s current schedule.",
      },
      { key: "freightAndBargeAnnual", label: "Freight, barge and delivery, per year", unit: "currency", example: 4000, group: "Island costs" },
      { key: "caretakerAnnual", label: "Caretaker or property management, per year", unit: "currency", example: 12000, group: "Island costs" },
      { key: "utilitiesAnnual", label: "Utilities, water and waste, per year", unit: "currency", example: 9000, group: "Island costs" },
      { key: "cartAndStorageAnnual", label: "Golf cart, mainland parking and storage, per year", unit: "currency", example: 3000, group: "Island costs" },
    ],
    compute: (x) => {
      const r = computeIsland({
        ...ownershipInput(x),
        boatOrFerryAnnual: v(x, "boatOrFerryAnnual"),
        dockageAnnual: v(x, "dockageAnnual"),
        clubDuesAnnual: v(x, "clubDuesAnnual"),
        freightAndBargeAnnual: v(x, "freightAndBargeAnnual"),
        caretakerAnnual: v(x, "caretakerAnnual"),
        utilitiesAnnual: v(x, "utilitiesAnnual"),
        cartAndStorageAnnual: v(x, "cartAndStorageAnnual"),
      });
      return {
        headline: { label: "Total cost per month", value: r.totalMonthly, format: "currency", strong: true },
        rows: [
          { label: "Ordinary ownership, per month", value: r.base.totalMonthly, format: "currency" },
          { label: "Island costs, per month", value: r.islandMonthly, format: "currency" },
          { label: "Island costs, per year", value: r.islandAnnual, format: "currency" },
          { label: "Island share of the total", value: r.islandSharePct, format: "percent" },
          { label: "Total cost per year", value: r.totalAnnual, format: "currency", strong: true },
          { label: "Cash down payment", value: r.base.cashDown, format: "currency" },
        ],
      };
    },
    notes: [
      "Boat purchase, hurricane preparation and building costs are not included.",
      "Costs differ sharply between bridged islands and boat-access-only islands.",
    ],
  },
];

export const toolBySlug = (slug: string) => tools.find((t) => t.slug === slug);

export const exampleValues = (tool: ToolDefinition): Record<string, number> =>
  Object.fromEntries(tool.fields.map((f) => [f.key, f.example]));

export const toolDisclaimer =
  "This tool gives an estimate from the figures you enter. It is not an appraisal, a loan offer, a rate quote, or financial, tax, legal or insurance advice. Starting figures are examples only, not market data.";
