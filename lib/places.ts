// The market list fixed by Master Charter v1.0, section 6 (decision R-05), with the official
// names and regional label required by Addendum I. URLs keep the barrier-islands segment.
// Lifestyle lines marked DRAFT are preview copy for James & Miriam to approve or replace.
// Personal lines come from the charter's personal brand story (section 4).

export type RegionSlug = "south-florida" | "florida-keys" | "barrier-islands";

export type Region = {
  slug: RegionSlug;
  name: string;
  character: string;
  feed: "south-florida" | "florida-keys" | null; // null: no authorized listing feed yet
};

export type Community = {
  slug: string;
  name: string;
  region: RegionSlug;
  line: string; // DRAFT lifestyle statement
  altNames?: string[]; // other names the place is known by (Addendum I)
  personal?: string; // from the charter's personal story
  signature?: boolean; // shown in the homepage Signature Places gallery
  photoBrief: string; // what the commissioned or licensed photograph should show
};

export const regions: Region[] = [
  { slug: "south-florida", name: "South Florida", character: "Architectural, metropolitan, sophisticated.", feed: "south-florida" },
  { slug: "florida-keys", name: "The Florida Keys", character: "Natural, coastal, relaxed.", feed: "florida-keys" },
  { slug: "barrier-islands", name: "Florida’s Gulf Coast Islands", character: "Gulf islands, some reached only by water.", feed: null },
];

export const communities: Community[] = [
  { slug: "miami", name: "Miami", region: "south-florida", line: "The metropolitan heart of South Florida.", signature: true, photoBrief: "Miami skyline across Biscayne Bay" },
  { slug: "south-miami", name: "South Miami", region: "south-florida", line: "A town within the city.", personal: "We have lived here.", signature: true, photoBrief: "South Miami residential street under tree canopy" },
  { slug: "pinecrest", name: "Pinecrest", region: "south-florida", line: "Space, gardens and estate living.", personal: "We have lived here.", signature: true, photoBrief: "Pinecrest estate home and grounds" },
  { slug: "fort-lauderdale", name: "Fort Lauderdale", region: "south-florida", line: "A city built along the water.", personal: "We have lived here.", signature: true, photoBrief: "Fort Lauderdale waterfront homes and boats" },
  { slug: "fort-lauderdale-isles-and-waterways", name: "The Isles and Waterways of Fort Lauderdale", region: "south-florida", line: "Homes with the boat at the back door.", photoBrief: "Aerial of the Las Olas isles and canals" },
  { slug: "key-largo", name: "Key Largo", region: "florida-keys", line: "The first of the Keys.", photoBrief: "Key Largo shoreline and mangroves" },
  { slug: "islamorada", name: "Islamorada", region: "florida-keys", line: "Life organized around the water.", photoBrief: "Islamorada flats at first light" },
  { slug: "marathon", name: "Marathon", region: "florida-keys", line: "The middle of the island chain.", photoBrief: "Marathon and the Seven Mile Bridge" },
  { slug: "summerland-key", name: "Summerland Key", region: "florida-keys", line: "A quieter Lower Keys island.", personal: "This was home.", photoBrief: "Summerland Key canal-front homes" },
  { slug: "lower-keys", name: "Lower Keys", region: "florida-keys", line: "Backcountry water and open sky.", photoBrief: "Lower Keys backcountry islands from the air" },
  { slug: "key-west", name: "Key West", region: "florida-keys", line: "The end of the road.", photoBrief: "Key West historic district street" },
  { slug: "sanibel", name: "Sanibel Island", region: "barrier-islands", line: "A Gulf island reached by causeway.", signature: true, photoBrief: "Sanibel beach and shoreline" },
  { slug: "captiva", name: "Captiva Island", region: "barrier-islands", line: "Past Sanibel, where the road ends.", signature: true, photoBrief: "Captiva beach at sunset" },
  { slug: "north-captiva", name: "North Captiva Island", altNames: ["Upper Captiva"], region: "barrier-islands", line: "Reached by boat or small plane.", personal: "Where we are building now.", signature: true, photoBrief: "North Captiva from the air" },
  { slug: "useppa-island", name: "Useppa Island", region: "barrier-islands", line: "A private island reached by boat.", personal: "Our second home for more than six years.", signature: true, photoBrief: "Useppa Island docks and shoreline" },
];

// The homepage gallery order set by Addendum C, section 7 (Section 05).
export const signaturePlaces: { name: string; href: string; line: string; personal?: string; photoBrief: string; tone: "navy" | "espresso" | "sand" }[] = [
  ...["miami", "south-miami", "pinecrest", "fort-lauderdale"].map((s) => pick(s, "navy")),
  {
    name: "Florida Keys",
    href: "/places/florida-keys/",
    line: "A different latitude.",
    personal: "Summerland Key was home.",
    photoBrief: "Florida Keys islands and shallow water from the air",
    tone: "sand" as const,
  },
  ...["captiva", "sanibel", "north-captiva", "useppa-island"].map((s) => pick(s, "espresso")),
];

function pick(slug: string, tone: "navy" | "espresso" | "sand") {
  const c = communities.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown community: ${slug}`);
  return { name: c.name, href: `/places/${c.region}/${c.slug}/`, line: c.line, personal: c.personal, photoBrief: c.photoBrief, tone };
}

export const regionBySlug = (slug: string) => regions.find((r) => r.slug === slug);
export const communitiesIn = (region: RegionSlug) => communities.filter((c) => c.region === region);
