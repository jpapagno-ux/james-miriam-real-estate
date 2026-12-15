import type { AdvisorySell } from "./types";

// WHY SELL WITH US. Source: CS-03 SELL-PAGE.md (docs/content/CS-03-SELL-PAGE.md), approved by
// James for implementation on 14 December 2026. The wording is not edited here: only
// apostrophes are set typographically. tests/cs03.test.ts checks every line against the source.
// Temporary local fallback until Sanity is connected, when this becomes the advisoryPage
// document "advisory-sell" (docs/content/sanity-migration.md).

export const sell: AdvisorySell = {
  _id: "advisory-sell",
  _type: "advisoryPage",
  slug: "sell",
  canonicalPath: "/sell/",
  publicationState: "approved",
  copySource: "CS-03 SELL-PAGE.md, owner-approved for implementation, 14 December 2026",
  reviewedAt: "2026-12-14",

  eyebrow: "The Papagno Team | Selling Your Home",

  hero: {
    heading: "See Beyond the Sale.",
    body: [
      "Selling a home is more than putting a property on the market. It is deciding what to do, when to do it, and how to protect the value you have built. We bring two perspectives to that decision, combining residential real estate experience with an understanding of property, construction and financing.",
    ],
    ctas: [
      { _key: "discuss", label: "Discuss Selling Your Home", href: "/contact/" },
      { _key: "estimate", label: "Estimate Your Net Proceeds", href: "/tools/seller-net-proceeds/" },
    ],
    media: { _key: "sell-hero", brief: "Florida home exterior, authentic licensed photograph, not presented as a listing or a past sale", ratio: "wide" },
  },

  framework: {
    _key: "framework",
    heading: "A 360° Perspective",
    body: [
      "Before we discuss a listing, we discuss your goals. Your timing, property condition, ownership costs and next move all influence the right strategy. We consider the property through the eyes of a buyer and through the eyes of capital, so you can evaluate the options with a clearer understanding of the trade-offs.",
    ],
  },

  preparation: {
    _key: "preparation",
    heading: "Prepare, improve or sell as-is?",
    items: [
      { _key: "as-is", title: "Sell as-is", summary: "evaluate the market for the property in its current condition and the likely buyer audience." },
      { _key: "targeted", title: "Targeted preparation", summary: "identify practical repairs, presentation and maintenance items worth considering before marketing." },
      { _key: "reposition", title: "Complete or reposition", summary: "for unfinished or complex properties, compare estimated completion costs, time, risk and potential resale value before committing capital." },
    ],
    note: "No improvement or pricing strategy guarantees a return. Obtain appropriate contractor estimates and professional advice where needed.",
  },

  pricing: {
    _key: "pricing",
    heading: "Price with evidence, not just aspiration",
    body: [
      "We consider relevant comparable sales, competing inventory, condition, location, market timing and buyer financing constraints. A comparative market analysis is not an appraisal. We review pricing and feedback with you as the market evolves.",
    ],
  },

  marketing: {
    _key: "marketing",
    heading: "Present your property with purpose",
    body: [
      "A proposed marketing plan may include professional photography, floor plans, property storytelling, brokerage-approved listing distribution, digital campaigns and qualified buyer outreach. The actual plan, budget and channels are agreed with you and the brokerage. No promise of placement, exposure or sale price.",
    ],
  },

  netProceeds: {
    _key: "capital",
    heading: "Understand what you may walk away with",
    body: [
      "Sale price is only one part of the equation. Explore estimated net proceeds after mortgage payoff, negotiated brokerage compensation, closing costs, concessions and other relevant expenses. Use our seller net proceeds tool, then review your assumptions with us. Estimates are illustrative; actual settlement figures come from the closing professionals.",
    ],
    tools: [{ _key: "seller-net", label: "Explore Seller Net Proceeds", href: "/tools/seller-net-proceeds/" }],
    media: { _key: "sell-net", brief: "Closing documents on a desk, authentic photograph", ratio: "portrait" },
  },

  geography: {
    _key: "geography",
    heading: "Florida homes, from the city to the islands",
    body: [
      "South Florida, the Florida Keys, Gulf Coast and barrier islands are distinct markets. Waterfront access, flood and insurance considerations, association documents, condition and local rules can influence a sale. Explore existing guides for markets actually served, including Sanibel, Captiva, North Captiva and Useppa where applicable.",
    ],
  },

  specialist: {
    _key: "specialist",
    heading: "When a sale is not straightforward",
    body: [
      "We can discuss the strategy for waterfront and second homes, condominiums, investment property, land, unfinished construction and lender-owned assets, where within our verified expertise and brokerage scope. For legal, tax, title, permitting, appraisal and lending matters, involve the appropriate licensed professionals.",
    ],
  },

  process: {
    _key: "process",
    heading: "Your next move — the selling process",
    steps: [
      { _key: "discovery", title: "Discovery", summary: "goals, timing, property details and next purchase plans." },
      { _key: "market-review", title: "Market review", summary: "comparable evidence, estimated costs and alternatives." },
      { _key: "preparation", title: "Preparation", summary: "agree pricing, presentation, disclosures and marketing plan." },
      { _key: "launch", title: "Launch", summary: "brokerage-approved distribution and inquiry handling." },
      { _key: "negotiate", title: "Negotiate", summary: "assess offers, contingencies, timing and estimated net proceeds." },
      { _key: "close", title: "Close", summary: "coordinate with authorized professionals and prepare for handover." },
    ],
  },

  faqs: {
    _key: "faqs",
    heading: "Common seller questions",
    items: [
      { _key: "worth", question: "What is my home worth?", answer: "A comparative market analysis considers relevant sales and current competition. An independent appraisal may be needed for a formal valuation." },
      { _key: "renovate", question: "Should I renovate before selling?", answer: "It depends on cost, timing, condition and buyer demand. Compare as-is and improved scenarios before committing funds." },
      { _key: "cost", question: "What does it cost to sell a home?", answer: "Costs vary by contract and property. Consider negotiated compensation, closing expenses, payoff, concessions and other obligations." },
      { _key: "buy-first", question: "Can I buy another home before selling?", answer: "Depending on your circumstances, options may exist. Discuss timing and consult a qualified lending professional for financing eligibility." },
      { _key: "how-long", question: "How long will my home take to sell?", answer: "Timing varies with price, market, condition and transaction terms. We can review local market evidence rather than promise a timeline." },
      { _key: "unfinished", question: "Can you help with an unfinished property?", answer: "Where within our service scope, we can help evaluate a sale strategy and coordinate with qualified specialists. Completion estimates require independent verification." },
    ],
  },

  consultation: {
    heading: "Let’s discuss your next move.",
    body: ["Tell us about the property, your timing and what you would like to accomplish. We can start with a conversation about your options."],
    names: "James & Miriam Papagno",
    brokerage: "Brown Harris Stevens",
    language: "Se habla español.",
    cta: { _key: "consult", label: "Request a Seller Consultation", href: "/contact/" },
    secondary: { _key: "meet", label: "Meet James & Miriam", href: "/our-story/" },
  },

  withheld: [
    { sentence: "Verify service areas and link only published guides.", reason: "An instruction to the builder, not to a seller. Followed: only the three published region guides are linked." },
    { sentence: "Keep separate lending identity and disclosures intact.", reason: "An instruction to the builder, not to a seller. Followed: no lending identity appears on this page." },
  ],
};
