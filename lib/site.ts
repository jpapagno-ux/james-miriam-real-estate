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
  connected: false,
} as const;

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

// Navigation is editorial content: it lives in content/navigation.ts (Addendum G, Sitemap V2.0).
export const primaryNav: NavItem[] = navigation.primary;
export const secondaryNav: NavItem[] = navigation.secondary;
export const letsTalk: NavItem = navigation.cta;

// Sections that exist in the route registry but are not built yet.
export const pendingSections: Record<string, { title: string; summary: string }> = {
  sell: {
    title: "Sell",
    summary: "Seller strategy from advisors who have also sat on the buyer’s and the lender’s side of the table.",
  },
  "next-move": {
    title: "What’s Your Next Move?",
    summary: "Life changes. So do your real estate needs. Staying, selling, buying, building or relocating.",
  },
  properties: {
    title: "Properties",
    summary: "Two separate property searches, South Florida and the Florida Keys, and hand-chosen Gulf Coast island homes.",
  },
  places: {
    title: "Places",
    summary: "South Florida, the Florida Keys and the Gulf Coast islands, from people who have lived there.",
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
