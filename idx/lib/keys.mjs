export const WORDS = {
  street: "st", avenue: "ave", road: "rd", drive: "dr", lane: "ln", boulevard: "blvd", court: "ct", circle: "cir",
  terrace: "ter", place: "pl", highway: "hwy", parkway: "pkwy", causeway: "cswy", trail: "trl",
  north: "n", south: "s", east: "e", west: "w", northeast: "ne", northwest: "nw", southeast: "se", southwest: "sw",
};

export const slugify = (s) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Same home, same key, however the feed spells the street. */
export function addressKey({ street, unit, postalCode, city }) {
  const norm = (s) => slugify(s ?? "").split("-").map((w) => WORDS[w] ?? w).join(" ");
  const u = norm(unit).replace(/^(unit|apt|apartment|suite|ste|no) /, "");
  return [norm(street), u, postalCode || norm(city)].join("|");
}
