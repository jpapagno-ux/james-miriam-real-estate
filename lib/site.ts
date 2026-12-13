// Single source for names, contact details and navigation.
// Every value marked VERIFY must be confirmed with Brown Harris Stevens before launch.

export const site = {
  projectCode: "JPMP-WEB-001",
  team: "James & Miriam Papagno",
  descriptor: "Real Estate & Lifestyle Advisory",
  brokerage: "Brown Harris Stevens", // VERIFY: exact licensed brokerage name for Florida advertising
  brandStatement: "Experience Changes Your Perspective.",
  contact: {
    // VERIFY: confirm the published phone and email, and add Miriam's details.
    phone: "561.479.6355",
    phoneHref: "tel:+15614796355",
    email: "jpapagno@bhsusa.com",
  },
  language: "Se habla español",
} as const;

export type NavItem = { label: string; href: string };

// Primary navigation as set by Master Charter v1.0, section 8.
export const primaryNav: NavItem[] = [
  { label: "Buy", href: "/buy/" },
  { label: "Sell", href: "/sell/" },
  { label: "Properties", href: "/properties/" },
  { label: "Places", href: "/places/" },
  { label: "Island Living", href: "/islanders-home/" },
  { label: "Our Story", href: "/our-story/" },
  { label: "Perspectives", href: "/perspectives/" },
];

export const letsTalk: NavItem = { label: "Let’s Talk", href: "/contact/" };

// Sections that exist in the route registry but are not built yet.
export const pendingSections: Record<string, { title: string; summary: string }> = {
  buy: {
    title: "Buy",
    summary: "Buyer representation shaped by property, capital, construction and lifestyle experience.",
  },
  sell: {
    title: "Sell",
    summary: "Seller strategy from advisors who have also sat on the buyer’s and the lender’s side of the table.",
  },
  properties: {
    title: "Properties",
    summary: "Two separate property searches: South Florida and the Florida Keys.",
  },
  places: {
    title: "Places",
    summary: "South Florida, the Florida Keys and the barrier islands, from people who have lived there.",
  },
  "islanders-home": {
    title: "The Islanders Home™",
    summary: "Island living first: daily life, access, boating, building and ownership. Then properties.",
  },
  "our-story": {
    title: "Our Story",
    summary: "Fort Lauderdale, South Miami, Pinecrest, Summerland Key, Useppa Island and North Captiva.",
  },
  perspectives: {
    title: "Perspectives",
    summary: "Notes on buying, selling, places, island living and capital, from experience.",
  },
  "case-studies": {
    title: "Case Studies",
    summary: "Verified situations and outcomes, published only with evidence and consent.",
  },
  contact: {
    title: "Let’s Talk",
    summary: "The contact form is being built. Until then, please call or email.",
  },
};

export const legalPages: Record<string, string> = {
  privacy: "Privacy",
  terms: "Terms",
  accessibility: "Accessibility",
  "fair-housing": "Fair Housing",
  "mls-disclosures": "MLS Disclosures",
};
