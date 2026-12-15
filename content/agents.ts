import type { GatedCta, TextBlock } from "./types";

// Advisor profile records (DA-01, completed by CS-04). One record and one page per person:
// the Sanity teamMember documents "team-james-papagno" and "team-miriam-papagno".
// Narrative source: CS-04 OUR-STORY.md, "proposed for owner approval". Wording is not edited.
// Each page stays "inReview", out of search and out of the sitemap, until that person approves
// their own narrative, title and language line (CS-04 editorial gate).

export type AgentKey = "james" | "miriam";

export type AgentRecord = {
  _id: string;
  key: AgentKey;
  path: string;
  name: string;
  role: string;
  publicationState: "inReview" | "approved";
  seo: { title: string; description: string; status: "proposed" | "approved" };
  sections: TextBlock[];
  closing: { heading: string | null; ctas: GatedCta[] };
  // Sections in the copy that describe content which does not exist yet. Shown only once it does.
  planned: TextBlock[];
  portrait: null; // Cloudinary public ID once a portrait is supplied and the repository is private
  focus: { status: "ownerSupplied" | "proposed"; items: string[] };
  appointmentUrl: string | null;
  nmls: string | null; // ID only; no mortgage company is named
};

export const agents: Record<AgentKey, AgentRecord> = {
  james: {
    _id: "team-james-papagno",
    key: "james",
    path: "/our-story/james-papagno/",
    name: "James Papagno",
    role: "Real Estate Associate, Brown Harris Stevens",
    publicationState: "inReview",
    seo: { title: "James Papagno | Florida Real Estate & Capital Perspective", description: "Explore James Papagno’s 36 years of experience across real estate, lending, construction financing, development and asset strategy.", status: "proposed" },
    sections: [
      {
        _key: "more-than-one-side",
        heading: "Real estate from more than one side of the table.",
        body: [
          "Over 36 years of professional experience have shaped the way James approaches property decisions. His background spans real estate, mortgage lending, construction financing, development, asset management, investment and sales. He has worked across the different considerations that can influence a property transaction, from capital and construction to ownership and disposition.",
          "For James, the asking price is only one part of the picture. Understanding the property, the financing, the potential improvements and the longer-term objectives can help buyers and sellers ask better questions.",
        ],
      },
      {
        _key: "eyes-of-capital",
        heading: "Through the Eyes of Capital",
        body: [
          "James brings a financial perspective to real estate: how a purchase may be structured, what it may cost to own and how a property fits the owner’s objectives. His lending background informs this educational approach; brokerage representation and separately licensed mortgage services must remain clearly distinguished.",
        ],
      },
      {
        _key: "ground-up",
        heading: "Build From the Ground Up",
        body: [
          "Land acquisition, construction budgets and financing are connected decisions. James helps clients identify questions to explore with architects, builders, lenders and other qualified professionals. His own North Captiva home-building journey adds a personal dimension to that perspective.",
        ],
      },
      {
        _key: "city-to-island",
        heading: "From city to island",
        body: [
          "James and Miriam have lived in Fort Lauderdale, South Miami, Pinecrest and Summerland Key, owned a second home on Useppa Island for more than six years and are building on North Captiva. Their experiences inform their approach to waterfront and island ownership.",
        ],
      },
    ],
    closing: {
      heading: "Let’s talk about your objectives.",
      ctas: [
        { _key: "contact", label: "Contact James", href: "/contact/" },
        { _key: "capital", label: "Through the Eyes of Capital", href: null },
        { _key: "build", label: "Build From the Ground Up", href: null },
        { _key: "tools", label: "Tools of the Trade", href: "/tools/" },
      ],
    },
    planned: [],
    portrait: null,
    // DA-01 §5, as supplied by the owner.
    focus: { status: "ownerSupplied", items: ["Real estate", "Investments", "Waterfront and second homes", "Land", "Construction", "Mortgage education"] },
    appointmentUrl: null,
    nmls: "461234",
  },
  miriam: {
    _id: "team-miriam-papagno",
    key: "miriam",
    path: "/our-story/miriam-papagno/",
    name: "Miriam Papagno",
    role: "Real Estate Associate, Brown Harris Stevens",
    publicationState: "inReview",
    seo: { title: "Miriam Papagno | Florida Real Estate & Lifestyle", description: "Meet Miriam Papagno and explore her perspective on homes, design, livability and Florida island ownership with Brown Harris Stevens.", status: "proposed" },
    sections: [
      {
        _key: "how-you-live",
        heading: "A home is about how you live.",
        body: [
          "Miriam brings a personal perspective to the search for a home, considering the relationship between design, layout, surroundings and everyday life. A property can look wonderful in photographs; the question is how it works for the person who will live there.",
        ],
      },
      {
        _key: "shaped-by-experience",
        heading: "A perspective shaped by experience",
        body: [
          "Together with James, Miriam has experienced different ways of living throughout Florida, from Fort Lauderdale, South Miami and Pinecrest to Summerland Key, Useppa Island and their North Captiva home-building journey.",
          "Those experiences inform a thoughtful approach to exploring homes, from indoor and outdoor living to practical questions about access, maintenance and the way a property fits a buyer’s stated priorities.",
        ],
      },
    ],
    closing: {
      heading: null,
      ctas: [
        { _key: "contact", label: "Contact Miriam", href: "/contact/" },
        { _key: "picks", label: "Explore Our Picks", href: null },
        { _key: "islanders", label: "The Islanders Home", href: "/islanders-home/" },
      ],
    },
    // CS-04 UI brief: Picks and Walk With Us appear "when actual content exists". None does yet.
    planned: [
      { _key: "picks", heading: "Miriam’s Picks", body: ["A planned editorial collection of properties selected for their design, livability, location or distinctive qualities. Each published selection will include Miriam’s own approved observations."] },
      { _key: "walk", heading: "Walk With Us", body: ["Join James and Miriam as they share their perspectives on selected properties through original walkthroughs, once approved films are available."] },
    ],
    portrait: null,
    // DA-01 §5: proposed categories only, not shown until Miriam confirms them.
    focus: { status: "proposed", items: ["Residential buying and selling", "Relocation", "Lifestyle and community guidance"] },
    appointmentUrl: null,
    nmls: null,
  },
};

export const agentList: AgentRecord[] = [agents.james, agents.miriam];
