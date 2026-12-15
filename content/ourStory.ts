import type { BrandStory } from "./types";

// OUR STORY. Source: CS-04 OUR-STORY.md (docs/content/CS-04-OUR-STORY.md), "proposed for owner
// approval", sent by James for build on 14 December 2026. Wording is not edited; apostrophes are
// typographic. In review until James and Miriam each approve their own narrative (editorial gate).
// A CTA with a null address has no page yet; lib/routes.ts hides it until one exists.

export const ourStory: BrandStory = {
  _id: "brand-story",
  _type: "brandStory",
  canonicalPath: "/our-story/",
  publicationState: "inReview",
  copySource: "CS-04 OUR-STORY.md, proposed for owner approval, 14 December 2026",
  reviewedAt: null,

  hero: {
    heading: "Experience Changes Your Perspective.",
    subheading: "Real estate from more than one side of the table.",
    body: [
      "A home is more than a transaction. It is where life happens, where capital is committed and where the next chapter begins. We believe the best place to start is with an understanding of what matters to you.",
      "James brings 36 years of professional experience across real estate, lending, construction financing, development, asset management and property sales. Together, James and Miriam bring a personal perspective shaped by living, owning and building homes in Florida.",
    ],
    ctas: [],
    media: { _key: "our-story-hero", brief: "Approved portrait of James and Miriam together, authentic photograph", ratio: "wide" },
  },

  perspectives: {
    _key: "two-perspectives",
    heading: "Two perspectives. One shared purpose.",
    body: [
      "James looks beyond the asking price to the financial, construction and ownership considerations behind a property. Miriam brings a complementary perspective on design, layout, livability and the experience of making a place home. Together, we help you explore the questions that matter before making a decision.",
    ],
    ctas: [
      { _key: "james", label: "Meet James", href: "/our-story/james-papagno/" },
      { _key: "miriam", label: "Meet Miriam", href: "/our-story/miriam-papagno/" },
    ],
  },

  journey: {
    _key: "journey",
    heading: "Our Florida journey",
    body: [
      "Our journey has taken us through Fort Lauderdale, South Miami and Pinecrest, to life on Summerland Key, more than six years with a second home on Useppa Island, and now our home-building journey on North Captiva Island.",
      "Each place has taught us something different about ownership: the relationship between a home and its surroundings, the practicalities of living near the water and the importance of understanding what comes with the lifestyle you choose.",
      "Our focus spans Miami, South Miami, Pinecrest, Fort Lauderdale, the Florida Keys and Florida’s Gulf Coast islands — Sanibel Island, Captiva Island, North Captiva Island and Useppa Island. We distinguish the places we have personally lived from the markets we serve.",
    ],
    entries: [
      { _key: "fort-lauderdale", place: "Fort Lauderdale", relationship: "Lived", href: "/places/south-florida/" },
      { _key: "south-miami", place: "South Miami", relationship: "Lived", href: "/places/south-florida/" },
      { _key: "pinecrest", place: "Pinecrest", relationship: "Lived", href: "/places/south-florida/" },
      { _key: "summerland-key", place: "Summerland Key", relationship: "Lived", href: "/places/florida-keys/" },
      { _key: "useppa", place: "Useppa Island", relationship: "Second home, more than six years", href: "/places/barrier-islands/" },
      { _key: "north-captiva", place: "North Captiva Island", relationship: "Home-building journey", href: "/places/barrier-islands/" },
    ],
    ctas: [
      { _key: "places", label: "Explore Places", href: "/places/south-florida/" },
      { _key: "islanders", label: "The Islanders Home", href: "/islanders-home/" },
    ],
  },

  perspective360: {
    eyebrow: "The 360° Perspective",
    heading: "The 360° Perspective",
    body: [
      "Real Estate — understand market position, comparable properties and transaction terms.",
      "Capital — consider financing, cash requirements and ownership expenses.",
      "Construction — identify questions about condition, improvements and renovation.",
      "Development — explore land, new construction and feasibility with qualified specialists.",
      "Asset Strategy — consider timing, ownership objectives and disposition alternatives.",
      "Lifestyle — understand how a property fits the way you want to live.",
    ],
    selectorLegend: "See how each discipline helps",
  },

  connects: {
    _key: "connects",
    heading: "Experience that connects the dots",
    body: [
      "Buying, selling, financing and building are often connected decisions. Our approach brings those considerations together while respecting the role of independent licensed professionals.",
    ],
    ctas: [
      { _key: "buy", label: "Buy With Us", href: "/buy/" },
      { _key: "sell", label: "Sell With Us", href: "/sell/" },
      { _key: "finance", label: "Mortgage & Financing", href: null },
      { _key: "build", label: "Build From the Ground Up", href: null },
      { _key: "tools", label: "Tools of the Trade", href: "/tools/" },
    ],
  },

  lifeChanges: {
    _key: "life-changes",
    heading: "Life changes. So do your real estate needs.",
    body: [
      "Whether you are considering more space, less house, a different lifestyle or a new beginning, the conversation should start with your objectives. Sometimes the right answer is to stay, renovate or reconsider the timing of a move.",
    ],
    ctas: [{ _key: "next-move", label: "Your Next Move", href: "/next-move/" }],
  },

  consultation: {
    heading: "Let’s talk about what’s next.",
    body: [],
    names: "James & Miriam Papagno",
    brokerage: "Brown Harris Stevens",
    language: "Se habla español.",
    cta: { _key: "consult", label: "Arrange a consultation", href: "/contact/" },
  },

  withheld: [
    { sentence: "Reuse the CS-01 buyer/seller component and its approved twelve explanations; these summaries are introductory copy, not a replacement dataset.", reason: "Instruction to the builder. Followed: the CS-01 component and its twelve explanations are reused." },
  ],
};
