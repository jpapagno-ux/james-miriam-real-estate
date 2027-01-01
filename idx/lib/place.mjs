import { WORDS, slugify } from "./keys.mjs";

/** "Star Island Drive" and "STAR ISLAND DR" become the same words. */
export const words = (s) => slugify(s ?? "").split("-").map((w) => WORDS[w] ?? w).filter(Boolean).join(" ");

/** Everything a place rule may look at in one RESO record. */
export const matchFields = (r) => ({
  subdivision: r.SubdivisionName, street: [r.StreetName, r.StreetSuffix].filter(Boolean).join(" "), mls_area: r.MLSAreaMajor,
  postal_code: String(r.PostalCode ?? "").slice(0, 5), city: r.City,
});

/** Lowest priority number wins. No match returns null: an unknown island is never guessed. */
export function placeFinder(rules) {
  const sorted = rules.map((r) => ({ ...r, want: words(r.match_value) })).sort((a, b) => a.priority - b.priority || a.rule_id - b.rule_id);
  return (match) => {
    const have = Object.fromEntries(Object.entries(match).map(([f, v]) => [f, words(v)]));
    const hit = sorted.find((r) => {
      const v = have[r.match_field];
      if (!v || !r.want) return false;
      if (r.only_postal && !r.only_postal.includes(have.postal_code)) return false;
      return r.match_type === "contains" ? ` ${v} `.includes(` ${r.want} `) : v === r.want;
    });
    return hit?.place_id ?? null;
  };
}
