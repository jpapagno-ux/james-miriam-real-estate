import { navigation } from "@/content/navigation";

// Single source for names, contact details and navigation.
// Every value marked VERIFY must be confirmed with Brown Harris Stevens before launch.

// DOMAINS (decided by James and Miriam, 14 December 2026).
// papagnoteam.com is the one public address. papagno.team redirects to it.
// Each of them also has an individual address on a subdomain. None of these is connected
// yet: the site stays on its protected Vercel address until launch is approved.
export const domains = {
  origin: "https://papagnoteam.com",
  redirects: ["www.papagnoteam.com", "papagno.team", "www.papagno.team"],
  individuals: { james: "james.papagnoteam.com", miriam: "miriam.papagnoteam.com" },
  // DA-01 §2: each personal address is a marketing entrance that redirects to a page on the
  // one site. It is not a separate site and is never a canonical address.
  agentPaths: { james: "/our-story/james-papagno/", miriam: "/our-story/miriam-papagno/" },
  // Short addresses kept as permanent redirects to the profile pages (CS-04 route reconciliation).
  agentAliases: { james: "/james", miriam: "/miriam" },
  display: "www.PapagnoTeam.com", // as shown beneath the brokerage logo
  connected: false,
} as const;

export const site = {
  projectCode: "JPMP-WEB-001",
  team: "James & Miriam Papagno",
  descriptor: "Real Estate & Lifestyle Advisory",
  brokerage: "Brown Harris Stevens", // VERIFY: exact licensed brokerage name for Florida advertising
  brandStatement: "Experience Changes Your Perspective.",
  // Contact details as supplied by James on 14 December 2026.
  // Email: the bhsusa.com addresses only (owner instruction, 30 December 2026). No
  // papagnoteam.com mailbox is shown anywhere on the site.
  // NMLS: the ID only, never a mortgage company name (James's standing rule: the real estate
  // and mortgage licences are not mixed in marketing). Miriam's ID has not been supplied.
  people: [
    { key: "james", name: "James Papagno", phone: "561.479.6355", phoneHref: "tel:+15614796355", email: "jpapagno@bhsusa.com", language: null, nmls: "461234" },
    { key: "miriam", name: "Miriam Papagno", phone: "305.803.2323", phoneHref: "tel:+13058032323", email: "mgilmore@bhsusa.com", language: "Se habla español", nmls: null },
  ],
  // Brown Harris Stevens offices (brokerage offices, not team-owned locations). No primary
  // office is assigned (DA-01 §4). South Miami address, telephone and website are owner
  // supplied. Miami Beach is the South Pointe office: James confirmed "show South Pointe" on
  // 14 December 2026, over the 1820 Bay Rd address in the DA-01 package. No Miami Beach
  // telephone was supplied, so none is shown. Affiliation is not yet verified with the brokerage.
  offices: [
    { key: "south-miami", name: "South Miami", lines: ["7500 Red Road, Suite A", "South Miami, FL 33143"], phone: "305.662.9975", phoneHref: "tel:+13056629975", website: "https://www.bhsusa.com/", affiliationVerified: false },
    { key: "miami-beach", name: "Miami Beach, South Pointe", lines: ["40 South Pointe Drive, Suite 110", "Miami Beach, FL 33139"], phone: null, phoneHref: null, website: "https://bhsmiami.com/", affiliationVerified: false },
  ],
  // The single number and address used where only one fits (call buttons, holding pages).
  contact: {
    phone: "561.479.6355",
    phoneHref: "tel:+15614796355",
    email: "jpapagno@bhsusa.com",
  },
  language: "Se habla español",
} as const;

export type NavItem = { _key: string; label: string; href: string };

// Navigation is editorial content: it lives in content/navigation.ts (Addendum G, Sitemap V2.0).
export const letsTalk: NavItem = navigation.cta;

// Sections that exist in the route registry but are not built yet.
export const pendingSections: Record<string, { title: string; summary: string }> = {
  "islanders-home": {
    title: "The Islanders Home™",
    summary: "Island living first: daily life, access, boating, building and ownership. Then properties.",
  },
  perspectives: {
    title: "Perspectives",
    summary: "Notes on buying, selling, places, island living and capital, from experience.",
  },
  "case-studies": {
    title: "Case Studies",
    summary: "Verified situations and outcomes, published only with evidence and consent.",
  },
};

export const legalPages: Record<string, string> = {
  privacy: "Privacy",
  terms: "Terms",
  accessibility: "Accessibility",
  "fair-housing": "Fair Housing",
  "mls-disclosures": "MLS Disclosures",
  "brokerage-disclosures": "Brokerage Disclosures",
  dmca: "DMCA Notice",
};

// FOOTER COMPLIANCE (owner instruction, 30 December 2026): the footer carries the same
// brokerage affiliations, MLS credit, licence line and MLS notice as the owner's other Brown
// Harris Stevens site, word for word, with that site's name, wording and logo left out. This
// site's feed is Miami only, so the Florida Keys board credit is not carried over.
export const compliance = {
  affiliationsLabel: "Affiliations",
  // Brown Harris Stevens affiliations, drawn in the footer's light colour.
  affiliations: [
    { src: "/footer/bhs-partnering-worldwide.svg", alt: "BHS Partnering Worldwide", w: 112, h: 17 },
    { src: "/footer/leading-real-estate-companies.svg", alt: "Leading Real Estate Companies of the World", w: 112, h: 26 },
    { src: "/footer/luxury-portfolio-international.svg", alt: "Luxury Portfolio International", w: 112, h: 28 },
    { src: "/footer/mayfair-international-realty.svg", alt: "Mayfair International Realty", w: 112, h: 25 },
  ],
  mlsLabel: "Powered by MLS Miami",
  mlsLogo: { src: "/footer/miami-realtors.png", alt: "MIAMI REALTORS®", w: 115, h: 38 },
  licence: "James Papagno and Miriam Papagno are licensed real estate associates with Brown Harris Stevens.",
  // Miami REALTORS IDX rules, Schedule A #10 and Schedule C #2-3. {year} follows the calendar.
  mlsNotice:
    "Copyright Southeast Florida Multiple Listing Service © {year}. Accuracy of listing information is not guaranteed. Listing information is provided for personal consumer, non-commercial use, solely to identify potential properties for potential purchase. All other use is strictly prohibited, is a violation of the terms of use, and may violate federal and state law. MLS data is deemed reliable but is not guaranteed accurate by MIAMI REALTORS®. Equal Housing Opportunity.",
  copyright: "Copyright © {year} James & Miriam Papagno. All Rights Reserved.",
  bottomLinks: [
    { label: "Terms & Conditions", href: "/legal/terms/" },
    { label: "Privacy Policy", href: "/legal/privacy/" },
    { label: "Accessibility", href: "/legal/accessibility/" },
    { label: "DMCA", href: "/legal/dmca/" },
    { label: "Site Map", href: "/sitemap.xml" },
  ],
} as const;

// Menus list only pages that are built. A section still on a holding page stays out of every
// menu until it is built (launch clearance); it returns automatically when it leaves
// pendingSections.
const menuReady = (item: NavItem) => !(item.href.split("/").filter(Boolean).join("/") in pendingSections);
export const primaryNav: NavItem[] = navigation.primary.filter(menuReady);
export const secondaryNav: NavItem[] = navigation.secondary.filter(menuReady);
export const indexPages = {
  properties: { title: "Properties", summary: "Two separate property searches, South Florida and the Florida Keys, and hand-chosen Gulf Coast island homes." },
  places: { title: "Places", summary: "South Florida, the Florida Keys and the Gulf Coast islands, from people who have lived there." },
};
