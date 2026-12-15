// Content contracts. Every editorial record has a stable _id and a _type that matches a
// schema in sanity/schemaTypes.ts, so a record here becomes a Sanity document unchanged.
// Components receive these records as props. No editorial copy lives in a component.

export type PublicationState = "draft" | "inReview" | "approved" | "published";

export type Cta = { _key: string; label: string; href: string };
export type MediaBrief = { _key: string; brief: string; ratio: "wide" | "portrait" | "cinema" | "square"; cloudinaryId?: string };

export type Discipline = { id: string; label: string; buyer: string; seller: string };

export type Pathway = { _key: string; title: string; summary: string; slug: string };
export type PickKind = { _key: string; label: string; focus: string };
export type RegionGateway = {
  _key: string;
  area: "south-florida" | "florida-keys" | "barrier-islands";
  title: string;
  summary: string;
  places: { name: string; href: string }[];
  cta: Cta;
};
export type Column = { _key: string; title: string; summary: string; href?: string };
export type Answer = { _key: string; question: string; answer: string; status: "proposed" | "approved" };

export type Homepage = {
  _id: "homepage";
  _type: "homepage";
  publicationState: PublicationState;
  copySource: string;
  hero: { heading: string; subheading: string; body: string[]; ctas: Cta[]; media: MediaBrief };
  perspective: {
    eyebrow: string;
    heading: string;
    body: string[];
    selectorLegend: string;
    whyBuy: { title: string; heading: string; body: string[]; cta: Cta; media: MediaBrief; answer: Answer };
    whySell: { title: string; heading: string; body: string[]; cta: Cta; media: MediaBrief; answer: Answer };
  };
  nextMove: { eyebrow: string; heading: string; body: string[]; pathways: Pathway[]; closing: string; cta: Cta; answer: Answer };
  closerLook: {
    heading: string;
    picks: { title: string; tagline: string; body: string[]; kinds: PickKind[]; previewNote: string };
    walk: { title: string; tagline: string; body: string[]; media: MediaBrief; previewNote: string };
  };
  findYourPlace: { eyebrow: string; heading: string; body: string[]; regions: RegionGateway[]; closing: string[]; answer: Answer };
  islanders: { eyebrow: string; heading: string; body: string[]; tagline: string; cta: Cta; media: MediaBrief };
  perspectives: { eyebrow: string; heading: string; body: string[]; columns: Column[]; cta: Cta; newsletter: string; previewNote: string; media: MediaBrief };
  consultation: { heading: string; body: string[]; subheading: string; names: string; brokerage: string; language: string; cta: Cta };
};

// Advisory pages (Buy, Sell, Our Story). One Sanity "advisoryPage" document each.
export type Faq = { _key: string; question: string; answer: string };
export type AdvisoryBuy = {
  _id: "advisory-buy";
  _type: "advisoryPage";
  slug: "buy";
  canonicalPath: "/buy/";
  publicationState: PublicationState;
  copySource: string;
  reviewedAt: string | null;
  hero: { heading: string; body: string[]; ctas: Cta[]; media: MediaBrief };
  perspective: {
    _key: "perspective";
    eyebrow: string;
    heading: string;
    intro: string;
    // Keyed by the shared discipline id in content/perspective360.json. Labels and the core
    // buyer line come from that shared record and are never repeated here.
    elaborations: Record<string, string>;
  };
  propertyTypes: { _key: "property-types"; heading: string; intro: string; items: { _key: string; title: string; summary: string }[]; cta: Cta; media: MediaBrief };
  capital: { _key: "capital"; heading: string; body: string[]; tools: Cta[]; media: MediaBrief };
  process: { _key: "process"; heading: string; steps: { _key: string; title: string; summary: string }[]; note: string };
  geography: { _key: "geography"; eyebrow: string; heading: string; body: string[]; regions: RegionGateway[]; closing: string[]; more: Cta };
  nextMove: { _key: "next-move"; heading: string; body: string[]; cta: Cta };
  closerLook: { _key: "closer-look"; heading: string; items: { _key: string; title: string; summary: string }[]; previewNote: string };
  faqs: { _key: "faqs"; heading: string; items: Faq[] };
  consultation: { heading: string; body: string[]; names: string; brokerage: string; language: string; cta: Cta };
};

export type TextBlock = { _key: string; heading: string; body: string[]; note?: string };
export type AdvisorySell = {
  _id: "advisory-sell";
  _type: "advisoryPage";
  slug: "sell";
  canonicalPath: "/sell/";
  publicationState: PublicationState;
  copySource: string;
  reviewedAt: string | null;
  eyebrow: string;
  hero: { heading: string; body: string[]; ctas: Cta[]; media: MediaBrief };
  framework: TextBlock;
  preparation: { _key: "preparation"; heading: string; items: { _key: string; title: string; summary: string }[]; note: string };
  pricing: TextBlock;
  marketing: TextBlock;
  netProceeds: { _key: "capital"; heading: string; body: string[]; tools: Cta[]; media: MediaBrief };
  geography: TextBlock;
  specialist: TextBlock;
  process: { _key: "process"; heading: string; steps: { _key: string; title: string; summary: string }[] };
  faqs: { _key: "faqs"; heading: string; items: Faq[] };
  consultation: { heading: string; body: string[]; names: string; brokerage: string; language: string; cta: Cta; secondary: Cta };
  // Sentences in the source that instruct the builder rather than address the reader.
  // They are recorded, not displayed, and are flagged for the owner (CS-03 report).
  withheld: { sentence: string; reason: string }[];
};

export type GatedCta = { _key: string; label: string; href: string | null };
export type BrandStory = {
  _id: "brand-story";
  _type: "brandStory";
  canonicalPath: "/our-story/";
  publicationState: PublicationState;
  copySource: string;
  reviewedAt: string | null;
  hero: { heading: string; subheading: string; body: string[]; ctas: Cta[]; media: MediaBrief };
  perspectives: { _key: "two-perspectives"; heading: string; body: string[]; ctas: GatedCta[] };
  journey: {
    _key: "journey";
    heading: string;
    body: string[];
    // Places and relationships exactly as the copy states them. No dates: none were supplied.
    entries: { _key: string; place: string; relationship: string; href: string | null }[];
    ctas: GatedCta[];
  };
  perspective360: { eyebrow: string; heading: string; body: string[]; selectorLegend: string };
  connects: { _key: "connects"; heading: string; body: string[]; ctas: GatedCta[] };
  lifeChanges: { _key: "life-changes"; heading: string; body: string[]; ctas: GatedCta[] };
  consultation: { heading: string; body: string[]; names: string; brokerage: string; language: string; cta: Cta };
  withheld: { sentence: string; reason: string }[];
};
