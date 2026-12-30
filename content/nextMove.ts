import { home } from "./home";
import type { LifeTransition, NextMoveLanding } from "./types";

// WHAT'S YOUR NEXT MOVE? Source: CS-05 Revision 2 handoff, 03-CONTENT.md ("proposed editorial
// copy for approval"), authorized for implementation by James on 16 December 2026 and again
// on 30 December 2026. Sentences are the source's own. The source is written in brief form,
// so each "Consider a, b and c" list is shown as a list, and nothing else is reworded.
// Temporary local fallback until Sanity is connected (docs/content/sanity-migration.md):
// the landing becomes advisoryPage "advisory-next-move" and each pathway a lifeTransition.
// In review until James accepts the protected preview: noindex and out of the sitemap.

const copySource = "CS-05 Revision 2, 03-CONTENT.md, authorized by James on 16 and 30 December 2026";
const authors = ["James Papagno", "Miriam Papagno"];
const state = "inReview" as const;
const tool = (slug: string) => slug;
const loanStudio = {
  sentence: "Link to existing Loan Studio loan-type education only if the actual route and approved content are verified; otherwise omit pending integration.",
  reason: "No Loan Studio route or content exists in this repository or its Vercel project (checked 30 December 2026). The link is omitted.",
};

export const nextMove: NextMoveLanding = {
  _id: "advisory-next-move",
  _type: "advisoryPage",
  slug: "next-move",
  canonicalPath: "/next-move/",
  publicationState: state,
  copySource,
  reviewedAt: null,
  hero: {
    heading: "What’s Your Next Move?",
    subheading: "Life changes. So do your real estate needs.",
    body: [
      "Sometimes the right move is to stay exactly where you are. Sometimes it is a different home, a new place, a different use of your equity, or the opportunity to build something better suited to the way you live. We help you look at the options before deciding what to do.",
    ],
    ctas: [{ _key: "talk", label: "Let’s talk about your next move.", href: "/contact/" }],
    media: { _key: "next-move-hero", brief: "A lived-in South Florida home at an unhurried hour, authentic photograph", ratio: "wide" },
  },
  perspective: {
    _key: "perspective",
    heading: "The 360° Perspective",
    links: [
      { _key: "buy", label: "Buy", href: "/buy/" },
      { _key: "sell", label: "Sell", href: "/sell/" },
      { _key: "our-story", label: "Our Story", href: "/our-story/" },
    ],
  },
  tools: { _key: "tools", heading: "Tools of the Trade™", body: [], media: { _key: "next-move-tools", brief: "none", ratio: "wide" } },
  consultation: {
    heading: "Let’s Talk About What’s Next",
    body: [],
    names: "James & Miriam Papagno",
    brokerage: "Brown Harris Stevens",
    language: "Se habla español.",
    cta: { _key: "consult", label: "Let’s talk about your next move.", href: "/contact/" },
  },
  // Structural labels only. They name a part of the page; they are not editorial copy.
  labels: {
    pathways: "Six ways to look at it",
    others: "Other pathways",
    factors: "What to consider",
    options: "Options and tradeoffs",
    local: "Local questions",
    tools: "Tools of the Trade™",
    related: "Related",
    faqs: "Questions",
    byline: "By",
  },
};

// Card titles and summaries are the homepage's six pathways (content/home.ts), one source.
export const pathwayCards = home.nextMove.pathways;

export const transitions: LifeTransition[] = [
  {
    _id: "life-transition-more-space-less-house",
    _type: "lifeTransition",
    slug: "more-space-less-house",
    canonicalPath: "/next-move/more-space-less-house/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "More Space. Less House.",
    directAnswer:
      "The right amount of space depends on how you use your home, what you want to maintain and the costs you are comfortable carrying. More square footage is not always the answer.",
    factorsLead: "Consider",
    decisionFactors: ["Layout", "Accessibility", "Storage", "Guest space", "Maintenance", "HOA", "Insurance", "Estimated taxes", "Transaction costs"],
    options: ["Staying and changing layout may be sensible; buying a larger or smaller residence means comparing recurring costs and up-front expenses."],
    local: ["Ask about ownership costs across South Florida and the Keys; verify all property-specific figures."],
    relatedTools: [tool("home-ownership-cost"), tool("seller-net-proceeds")],
    related: [
      { _key: "buy", label: "Buy", href: "/buy/" },
      { _key: "sell", label: "Sell", href: "/sell/" },
    ],
    faqs: [
      { _key: "where-to-start", question: "Where do I start?", answer: "Identify the spaces you use and those you don’t." },
      { _key: "what-to-compare", question: "What should I compare?", answer: "Current and potential monthly ownership costs, transaction costs and upkeep." },
    ],
    cta: { _key: "cta", label: "Explore your options.", href: "/contact/" },
    sources: [],
    withheld: [],
  },
  {
    _id: "life-transition-living-together",
    _type: "lifeTransition",
    slug: "living-together",
    canonicalPath: "/next-move/living-together/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "Living Together",
    directAnswer: "A home shared with people you care about should offer both connection and privacy. Start with how each person wants to use the space.",
    factorsLead: "Consider",
    decisionFactors: ["Independent entrances", "Flexible rooms", "Shared areas", "Bathrooms", "Accessibility", "Parking", "Permitted use"],
    options: ["Compare adapting your current home, buying a different layout, or building; evaluate costs and verify permits/zoning with qualified professionals."],
    local: [],
    relatedTools: [tool("home-ownership-cost")],
    related: [{ _key: "buy", label: "Buy", href: "/buy/" }],
    faqs: [
      { _key: "guest-suite", question: "Does a guest suite automatically qualify as a separate residence?", answer: "No; permitted use and requirements must be verified." },
      { _key: "without-a-property", question: "Can we start without choosing a property?", answer: "Yes; identify practical needs and budget assumptions first." },
    ],
    cta: { _key: "cta", label: "Discuss a home that works for you.", href: "/contact/" },
    sources: [],
    withheld: [{ sentence: "relevant verified construction guidance", reason: "No construction guidance page exists on the site. The link is omitted." }],
  },
  {
    _id: "life-transition-lifestyle-and-relocation",
    _type: "lifeTransition",
    slug: "lifestyle-and-relocation",
    canonicalPath: "/next-move/lifestyle-and-relocation/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "A Different Lifestyle",
    directAnswer: "Choosing a new place is about everyday life as much as the house. Consider access, travel, maintenance and true ownership costs together.",
    factorsLead: "Consider",
    decisionFactors: ["Transportation", "Services", "Boating access", "Utilities", "Coverage", "Ongoing maintenance"],
    factorsNote: "Verify details.",
    options: ["Compare city living, coastal homes, waterfront and island residences.", "Renting or visiting before buying may help you understand practical differences."],
    local: [],
    relatedTools: [tool("island-ownership-cost")],
    related: [{ _key: "places", label: "Places", href: "/places/" }],
    faqs: [
      { _key: "island-home", question: "What is different about an island home?", answer: "Access, utilities and maintenance may vary by property; verify them before committing." },
      { _key: "compare-first", question: "What should I compare first?", answer: "Daily routine, ownership expenses and travel needs." },
    ],
    cta: { _key: "cta", label: "Find the place that suits your priorities.", href: "/contact/" },
    sources: [],
    withheld: [
      { sentence: "avoid steering", reason: "An instruction to the builder (fair housing), not copy for the reader." },
      { sentence: "Links: Islanders Home", reason: "Owner instruction of 30 December 2026: no Islanders Home reference on this site for now." },
    ],
  },
  {
    _id: "life-transition-new-beginnings",
    _type: "lifeTransition",
    slug: "new-beginnings",
    canonicalPath: "/next-move/new-beginnings/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "A New Beginning",
    directAnswer: "A changing household can create housing decisions that deserve time and discretion. You do not need to decide everything at once.",
    factorsLead: "Start with",
    decisionFactors: ["Immediate housing needs", "Title/decision authority", "Timing", "Affordability", "Practical property considerations"],
    options: ["Options may include staying, selling or finding another home; qualified legal, tax and lending professionals must advise on individual rights and financial consequences."],
    local: [],
    relatedTools: [],
    related: [
      { _key: "sell", label: "Sell", href: "/sell/" },
      { _key: "buy", label: "Buy", href: "/buy/" },
      { _key: "tools", label: "Tools of the Trade™", href: "/tools/" },
    ],
    faqs: [
      { _key: "personal-details", question: "Do I have to disclose personal details to explore options?", answer: "No; a general discussion can begin with practical needs." },
      { _key: "legal-rights", question: "Can you determine my legal rights?", answer: "No; consult your own qualified legal professional." },
    ],
    cta: { _key: "cta", label: "Request a private conversation.", href: "/contact/" },
    sources: [],
    withheld: [{ sentence: "No targeted marketing or sensitive inference.", reason: "An instruction to the builder, not copy for the reader. It is followed: no form field, tracking or audience is tied to this page." }],
  },
  {
    _id: "life-transition-estate-and-inherited-property",
    _type: "lifeTransition",
    slug: "estate-and-inherited-property",
    canonicalPath: "/next-move/estate-and-inherited-property/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "When Life Changes",
    directAnswer: "An inherited property may bring emotional and practical questions. Start by understanding the property and who is authorized to make decisions.",
    factorsLead: "Consider",
    decisionFactors: ["Condition", "Expenses", "Documentation", "Maintenance", "Potential options: retain, improve, sell or other lawful disposition"],
    options: ["Verify ownership and authority with counsel; tax, probate and valuation questions need appropriate professionals."],
    local: [],
    relatedTools: [tool("seller-net-proceeds")],
    related: [{ _key: "sell", label: "Sell", href: "/sell/" }],
    faqs: [
      { _key: "sell-immediately", question: "Can I sell an inherited home immediately?", answer: "The authority and documentation must be confirmed with legal counsel before any action." },
      { _key: "team-help", question: "What can your team help with?", answer: "Property condition, market context and a possible sale strategy once authority is established." },
    ],
    cta: { _key: "cta", label: "Talk through the next steps privately.", href: "/contact/" },
    sources: [],
    withheld: [{ sentence: "Avoid predictions about inheritance tax or ownership rights.", reason: "An instruction to the builder, not copy for the reader. It is followed: the page predicts neither." }],
  },
  {
    _id: "life-transition-equity-build-or-renovate",
    _type: "lifeTransition",
    slug: "equity-build-or-renovate",
    canonicalPath: "/next-move/equity-build-or-renovate/",
    publicationState: state,
    copySource,
    reviewedAt: null,
    authors,
    title: "Stay. Sell. Or Solve?",
    directAnswer: "A different home is not the only option. Compare the cost and practical impact of staying, renovating, selling or building before committing.",
    factorsLead: "Consider",
    decisionFactors: ["Equity", "Existing obligations", "Renovation scope", "Permitting", "Carrying costs", "Contingency", "Time", "Your intended use"],
    options: [
      "Compare a realistic project budget against transaction and ownership costs.",
      "Financing scenarios are educational only until reviewed by an appropriate lender; verify actual terms and eligibility.",
    ],
    local: [],
    relatedTools: [tool("home-ownership-cost"), tool("seller-net-proceeds"), tool("investment-return")],
    related: [],
    faqs: [
      { _key: "renovating-cheaper", question: "Is renovating always cheaper than moving?", answer: "Not necessarily; compare documented bids, carrying costs and transaction costs." },
      { _key: "building-before-parcel", question: "Can I explore building before selecting a parcel?", answer: "Yes; clarify scope, budget and land requirements." },
    ],
    cta: { _key: "cta", label: "Let’s compare your options.", href: "/contact/" },
    sources: [],
    withheld: [loanStudio, { sentence: "current construction content if available", reason: "No construction content exists on the site. The link is omitted." }],
  },
];

export const transitionBySlug = (slug: string) => transitions.find((t) => t.slug === slug);
