import type { AdvisoryBuy } from "./types";

// WHY BUY WITH US. Source: CS-02 BUY-PAGE.md, 13 December 2026: "proposed copy for approval".
// The wording is not edited here. It is in review, not approved, so publicationState says so.
// Temporary local fallback: this file is the single editorial source for /buy/ until Sanity
// is connected, when it becomes the advisoryPage document "advisory-buy" and is deleted
// (docs/content/sanity-migration.md).

export const buy: AdvisoryBuy = {
  _id: "advisory-buy",
  _type: "advisoryPage",
  slug: "buy",
  canonicalPath: "/buy/",
  publicationState: "inReview",
  copySource: "CS-02 BUY-PAGE.md, proposed copy for approval, 13 December 2026",
  reviewedAt: null,

  hero: {
    heading: "See Beyond the Property.",
    body: [
      "Buying a home is more than finding a place you love. It is understanding what you are buying, what it will cost to own, what you could do with it and how it fits your next chapter.",
      "James brings 36 years of experience across real estate, lending, construction, development and asset strategy. Together, we bring firsthand experience of living and owning homes in Florida and its islands. We help you look at the whole decision, not just the asking price.",
    ],
    ctas: [
      { _key: "talk", label: "Let’s Talk About Buying", href: "/contact/" },
      { _key: "properties", label: "Explore Properties", href: "/properties/" },
    ],
    media: { _key: "buy-hero", brief: "Waterfront or estate home, authentic photograph", ratio: "wide" },
  },

  perspective: {
    _key: "perspective",
    eyebrow: "The 360° Perspective",
    heading: "Real estate from more than one side of the table.",
    intro: "Six disciplines help us ask better questions before you make an offer.",
    elaborations: {
      "real-estate": "Consider recent comparable transactions, condition and terms rather than relying on asking price alone.",
      capital: "Compare cash requirements, monthly expenses and contingencies with your lender.",
      construction: "Identify issues to investigate with qualified inspectors and contractors.",
      development: "Verify zoning, permits, setbacks, utilities and buildability before relying on potential.",
      "asset-strategy": "Explore how the property fits your plans without assuming appreciation or rental income.",
      lifestyle: "Consider access, layout, maintenance, boating and the everyday practicalities that matter to you.",
    },
  },

  propertyTypes: {
    _key: "property-types",
    heading: "What are you looking for?",
    intro: "Start with the way you want to live, not just a price range.",
    items: [
      { _key: "luxury", title: "Luxury homes and estates", summary: "Space, layout, grounds, condition and upkeep." },
      { _key: "waterfront", title: "Waterfront homes", summary: "Dockage, water depth, bridge clearance, seawalls and insurance, verified for each property." },
      { _key: "condominiums", title: "Condominiums", summary: "Association documents, reserves, assessments, inspections, restrictions and financing eligibility." },
      { _key: "island", title: "Island and second homes", summary: "Access, utilities, maintenance, storm preparation and ownership costs." },
      { _key: "land", title: "Land and new construction", summary: "Permitting, feasibility, budget, site conditions and delivery logistics." },
      { _key: "investment", title: "Investment property", summary: "Income assumptions, expenses, restrictions and exit options; no promised returns." },
    ],
    cta: { _key: "properties", label: "Explore Properties", href: "/properties/" },
    media: { _key: "buy-types", brief: "Editorial image of a home: terrace, dock or interior", ratio: "portrait" },
  },

  capital: {
    _key: "capital",
    heading: "Through the Eyes of Capital",
    body: [
      "The asking price is only the beginning. A purchase may involve closing costs, taxes, insurance, association fees, maintenance, financing and future improvements.",
      "Waterfront and island properties can add dock, boat, transport and specialized maintenance costs.",
      "We help you identify the questions to ask and compare scenarios before committing. Your lender, insurer, tax adviser and other qualified professionals confirm the details.",
    ],
    tools: [
      { _key: "ownership", label: "Estimate Home Ownership Costs", href: "/tools/home-ownership-cost/" },
      { _key: "island", label: "Explore Island Ownership Costs", href: "/tools/island-ownership-cost/" },
      { _key: "investment", label: "Explore Investment Returns", href: "/tools/investment-return/" },
    ],
    media: { _key: "buy-capital", brief: "Authentic ownership detail: dock, seawall or roofline", ratio: "wide" },
  },

  process: {
    _key: "process",
    heading: "Our buying process",
    steps: [
      { _key: "understand", title: "Understand", summary: "Discuss your objectives, timing, budget and property requirements; explain representation and compensation before touring where required." },
      { _key: "discover", title: "Discover", summary: "Explore suitable authorized inventory and compare objective property features and locations." },
      { _key: "evaluate", title: "Evaluate", summary: "Review available comparable sales, ownership costs, disclosures and potential issues; coordinate independent inspections and specialist advice." },
      { _key: "negotiate", title: "Negotiate", summary: "Discuss price, terms, contingencies and timing; prepare offers with your authorization." },
      { _key: "execute", title: "Execute", summary: "Coordinate milestones with the lender, title/closing professionals and other parties; track deadlines and prepare for closing." },
    ],
    note: "No promise of acceptance, financing, condition or outcome.",
  },

  geography: {
    _key: "geography",
    eyebrow: "Find your place",
    heading: "Find your place",
    body: [],
    regions: [
      {
        _key: "south-florida",
        area: "south-florida",
        title: "South Florida",
        summary: "Compare urban condominiums, established residential areas, estate homes and waterfront properties.",
        places: [
          { name: "Miami", href: "/places/south-florida/miami/" },
          { name: "South Miami", href: "/places/south-florida/south-miami/" },
          { name: "Pinecrest", href: "/places/south-florida/pinecrest/" },
          { name: "Fort Lauderdale", href: "/places/south-florida/fort-lauderdale/" },
          { name: "The Isles and Waterways of Fort Lauderdale", href: "/places/south-florida/fort-lauderdale-isles-and-waterways/" },
        ],
        cta: { _key: "sf-guide", label: "South Florida guide", href: "/places/south-florida/" },
      },
      {
        _key: "florida-keys",
        area: "florida-keys",
        title: "Florida Keys",
        summary: "Consider boating access, flood and wind insurance, local regulations and maintenance.",
        places: [
          { name: "Key Largo", href: "/places/florida-keys/key-largo/" },
          { name: "Islamorada", href: "/places/florida-keys/islamorada/" },
          { name: "Marathon", href: "/places/florida-keys/marathon/" },
          { name: "Summerland Key", href: "/places/florida-keys/summerland-key/" },
          { name: "Lower Keys", href: "/places/florida-keys/lower-keys/" },
          { name: "Key West", href: "/places/florida-keys/key-west/" },
        ],
        cta: { _key: "fk-guide", label: "Florida Keys guide", href: "/places/florida-keys/" },
      },
      {
        _key: "gulf-coast-islands",
        area: "barrier-islands",
        title: "Florida Gulf Coast Islands",
        summary: "Compare access, utilities, ownership arrangements and construction logistics.",
        places: [
          { name: "Sanibel Island", href: "/places/barrier-islands/sanibel/" },
          { name: "Captiva Island", href: "/places/barrier-islands/captiva/" },
          { name: "North Captiva Island (Upper Captiva)", href: "/places/barrier-islands/north-captiva/" },
          { name: "Useppa Island", href: "/places/barrier-islands/useppa-island/" },
        ],
        cta: { _key: "gci-guide", label: "Gulf Coast Islands guide", href: "/places/barrier-islands/" },
      },
    ],
    closing: [
      "Our personal experience includes living on Summerland Key, more than six years with a second home on Useppa Island and building our next home on North Captiva.",
    ],
    more: { _key: "islanders", label: "The Islanders Home", href: "/islanders-home/" },
  },

  nextMove: {
    _key: "next-move",
    heading: "Your Next Move",
    body: [
      "More space. Less house. Living together. A different lifestyle. A new beginning.",
      "Sometimes buying is the answer; sometimes staying or renovating deserves a closer look. We begin with your objectives, not a predetermined transaction.",
      "Private consultation is available for complex transitions.",
    ],
    cta: { _key: "next-move", label: "Explore Your Next Move", href: "/next-move/" },
  },

  closerLook: {
    _key: "closer-look",
    heading: "Worth a Closer Look",
    items: [
      { _key: "picks", title: "Jim & Miriam’s Picks", summary: "Discover selected homes and why they caught our attention." },
      { _key: "walk", title: "Walk With Us", summary: "Join us on personally filmed visits when available, with our observations alongside authorized listing facts." },
    ],
    previewNote: "Private preview. No picks or films have been approved yet, so none are shown.",
  },

  faqs: {
    _key: "faqs",
    heading: "Buyer questions",
    items: [
      {
        _key: "waterfront",
        question: "What should I consider before buying a waterfront home in Florida?",
        answer: "Review dock and seawall condition, navigable access, water depth, bridge clearance, flood exposure, insurance and applicable permits. Verify these for the specific property with qualified specialists.",
      },
      {
        _key: "cost",
        question: "How do I compare the cost of buying and owning a home?",
        answer: "Start with price, down payment, closing costs and financing, then estimate taxes, insurance, association fees, maintenance and reserves. Obtain property-specific quotes and use our ownership calculator to compare assumptions.",
      },
      {
        _key: "buy-before-selling",
        question: "Can I buy before selling my current home?",
        answer: "It depends on available funds, lender requirements, timing and contract terms. Compare selling first, buying first and a negotiated contingency with your lender and agent before committing.",
      },
      {
        _key: "condominium",
        question: "What should I review before buying a Florida condominium?",
        answer: "Request current association documents, budgets, reserves, assessments, applicable inspection reports, insurance and restrictions. Confirm financing eligibility with your lender and obtain legal advice where needed.",
      },
      {
        _key: "north-captiva-useppa",
        question: "What is different about buying on North Captiva or Useppa Island?",
        answer: "Access and logistics matter as much as the house. Investigate transportation, utilities, emergency access, insurance, maintenance and any association or club arrangements for the specific property. North Captiva and Useppa have distinct access and ownership arrangements; do not assume they are interchangeable.",
      },
      {
        _key: "renovation",
        question: "Can you help me evaluate a property that needs renovation or a new build?",
        answer: "We can help identify questions about condition, potential and costs, and coordinate with qualified inspectors, architects, contractors and local authorities. Feasibility and budgets must be independently verified.",
      },
      {
        _key: "representation",
        question: "How does buyer representation and compensation work?",
        answer: "We discuss the scope of representation, any required written agreement and how compensation may be paid before proceeding. Compensation is negotiable and not set by law. Review the actual agreement and applicable brokerage requirements.",
      },
      {
        _key: "where",
        question: "Where do you work?",
        answer: "Our focus includes Miami, South Miami, Pinecrest, Fort Lauderdale, the Florida Keys, Sanibel, Captiva, North Captiva and Useppa Island. Property availability depends on authorized sources.",
      },
    ],
  },

  consultation: {
    heading: "Let’s Talk About What’s Next",
    body: [
      "Tell us what you are looking for, where you want to live and what matters most. You don’t need to have every answer before we start the conversation.",
    ],
    names: "James & Miriam Papagno",
    brokerage: "Brown Harris Stevens",
    language: "Se habla español.",
    cta: { _key: "consult", label: "Schedule a Buyer Consultation", href: "/contact/" },
  },
};
