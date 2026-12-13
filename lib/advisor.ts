import { exampleValues, toolBySlug, type Row } from "./calculators/definitions";
import type { Listing } from "./idx/shared/types";

// The J&M Property Advisor runs on Base44. The website sends it a listing ID, the
// visitor's question and, when the price is known, the output of this site's own
// ownership calculator for that price. It sends no other property data: the advisor
// holds its own record for each property and can only discuss that one.

export const advisorName = "J&M Property Advisor";

const fmt = (r: Row) =>
  r.value == null
    ? "not available"
    : r.format === "currency"
      ? `$${Math.round(r.value).toLocaleString("en-US")}`
      : r.format === "percent"
        ? `${r.value.toFixed(2)}%`
        : r.value.toFixed(2);

// Plain-text calculator output for one listing, or undefined when there is no price to work from.
export function calculatorBrief(listing: Listing): string | undefined {
  if (listing.price == null) return undefined;
  const island = listing.feed !== "south-florida";
  const tool = toolBySlug(island ? "island-ownership-cost" : "home-ownership-cost");
  if (!tool) return undefined;
  const values: Record<string, number> = { ...exampleValues(tool), price: listing.price };
  const result = tool.compute(values);
  const assumptions = tool.fields
    .filter((f) => f.key !== "price")
    .map((f) => `${f.label}: ${f.unit === "currency" ? "$" + values[f.key]!.toLocaleString("en-US") : values[f.key] + (f.unit === "percent" ? "%" : f.unit === "years" ? " years" : "")}`)
    .join("; ");
  const text = [
    `Calculator: ${tool.title}, run for a purchase price of $${listing.price.toLocaleString("en-US")}.`,
    `Every other input is an example figure, not a quote or a market rate: ${assumptions}.`,
    `${result.headline.label}: ${fmt(result.headline)}.`,
    ...result.rows.map((r) => `${r.label}: ${fmt(r)}.`),
    `The visitor can change every figure at /tools/${tool.slug}/.`,
  ].join("\n");
  return text.slice(0, 1500);
}
