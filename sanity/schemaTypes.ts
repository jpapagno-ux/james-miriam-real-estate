// SANITY SCHEMA FOUNDATION (Addendum H, sections 5, 6 and 8; Addendum I; Addendum F).
// Seventeen reusable types. These are plain Sanity schema objects, so this file can be
// handed to a Sanity Studio unchanged once the project exists. The "sanity" package is
// not installed yet and no project or dataset has been created (see
// docs/content/sanity-migration.md). Until then content/ holds the same records locally.

type Field = { name: string; title?: string; type: string; description?: string; of?: unknown[]; to?: unknown[]; options?: unknown; fields?: Field[]; validation?: unknown; initialValue?: unknown };
type SchemaType = { name: string; title: string; type: "document" | "object"; description?: string; fields: Field[] };

const required = (rule: { required: () => unknown }) => rule.required();
const str = (name: string, title?: string, description?: string): Field => ({ name, title, type: "string", description });
const text = (name: string, title?: string, description?: string): Field => ({ name, title, type: "text", description });
const bool = (name: string, title?: string, description?: string): Field => ({ name, title, type: "boolean", description, initialValue: false });
const date = (name: string, title?: string, description?: string): Field => ({ name, title, type: "date", description });
const slug = (source = "title"): Field => ({ name: "slug", type: "slug", options: { source }, validation: required });
const ref = (name: string, to: string[], title?: string, description?: string): Field => ({ name, title, type: "reference", to: to.map((type) => ({ type })), description });
const refs = (name: string, to: string[], title?: string, description?: string): Field => ({ name, title, type: "array", of: [{ type: "reference", to: to.map((type) => ({ type })) }], description });
const list = (name: string, of: string, title?: string, description?: string): Field => ({ name, title, type: "array", of: [{ type: of }], description });
const body = (name = "body", title = "Body"): Field => ({ name, title, type: "array", of: [{ type: "block" }] });

// Controlled publishing: every document moves draft → in review → approved → published.
const workflow: Field[] = [
  {
    name: "publicationState",
    title: "Publication state",
    type: "string",
    options: { list: ["draft", "inReview", "approved", "published"], layout: "radio" },
    initialValue: "draft",
    validation: required,
  },
  str("approvedBy", "Approved by"),
  date("lastReviewed", "Last reviewed"),
  bool("aiKnowledgeEligible", "The J&M Property Advisor may use this", "Only approved, published content should be eligible."),
];
const seo: Field = { name: "seo", title: "SEO", type: "seoMetadata" };

export const schemaTypes: SchemaType[] = [
  {
    name: "seoMetadata",
    title: "SEO metadata",
    type: "object",
    fields: [str("title", "Title"), text("description", "Meta description"), str("canonicalPath", "Canonical path"), ref("openGraphImage", ["mediaReference"], "Share image"), bool("noIndex", "Hide from search engines")],
  },
  {
    name: "callToAction",
    title: "Call to action",
    type: "object",
    fields: [{ ...str("label", "Label"), validation: required }, { ...str("href", "Link"), validation: required }, str("style", "Style", "primary or ghost")],
  },
  {
    name: "mediaReference",
    title: "Media reference",
    type: "document",
    description: "One approved photograph or film held in Cloudinary. No MLS photography without the provider's permission.",
    fields: [
      { ...str("title", "Title"), validation: required },
      { ...str("cloudinaryPublicId", "Cloudinary public ID"), validation: required },
      str("kind", "Kind", "image or video"),
      { ...str("alt", "Alt text"), validation: required },
      str("caption", "Caption"),
      str("credit", "Credit"),
      { name: "focalPoint", title: "Focal point", type: "object", fields: [{ name: "x", type: "number" }, { name: "y", type: "number" }] },
      str("usageRights", "Usage rights", "Who owns it and what the licence allows."),
      bool("publicationPermission", "Cleared for publication"),
      bool("aiGenerated", "AI-generated", "Never shown as a photograph of a real listing."),
      ...workflow,
    ],
  },
  {
    name: "faq",
    title: "FAQ",
    type: "document",
    fields: [{ ...str("question", "Question"), validation: required }, { ...text("answer", "Answer"), validation: required }, list("sources", "url", "Sources"), str("answerKind", "Fact or opinion", "fact or editorial"), ...workflow],
  },
  {
    name: "siteSettings",
    title: "Site settings",
    type: "document",
    fields: [
      str("teamName", "Team name"),
      str("brokerage", "Brokerage name", "Exactly as licensed for Florida advertising."),
      str("masterHeadline", "Master headline"),
      str("phone", "Phone"),
      str("email", "Email"),
      str("languageLine", "Language line"),
      text("brokerageDisclosure", "Brokerage disclosure"),
      text("fairHousingStatement", "Fair housing statement"),
      seo,
    ],
  },
  {
    name: "navigation",
    title: "Navigation",
    type: "document",
    fields: [list("primary", "callToAction", "Primary navigation"), { name: "cta", title: "Persistent call to action", type: "callToAction" }, list("secondary", "callToAction", "Secondary and footer links")],
  },
  {
    name: "discipline",
    title: "Professional discipline",
    type: "document",
    description: "One of the six disciplines of the 360° Perspective.",
    fields: [{ ...str("label", "Label"), validation: required }, slug("label"), { name: "order", type: "number" }, text("buyer", "For buyers"), text("seller", "For sellers"), ...workflow],
  },
  {
    name: "teamMember",
    title: "Team member",
    type: "document",
    fields: [{ ...str("name", "Name"), validation: required }, slug("name"), str("role", "Role", "Verified title only."), body("biography", "Biography"), list("credentials", "string", "Verified credentials"), ref("portrait", ["mediaReference"], "Portrait"), seo, ...workflow],
  },
  {
    name: "homepage",
    title: "Homepage",
    type: "document",
    description: "Eight editorial chapters. Mirrors content/home.ts field for field.",
    fields: [
      { name: "hero", type: "object", fields: [str("heading"), str("subheading"), list("body", "text"), list("ctas", "callToAction"), ref("media", ["mediaReference"])] },
      { name: "perspective", type: "object", fields: [str("eyebrow"), str("heading"), list("body", "text"), refs("disciplines", ["discipline"]), { name: "whyBuy", type: "object", fields: [str("title"), str("heading"), list("body", "text"), { name: "cta", type: "callToAction" }, ref("answer", ["faq"])] }, { name: "whySell", type: "object", fields: [str("title"), str("heading"), list("body", "text"), { name: "cta", type: "callToAction" }, ref("answer", ["faq"])] }] },
      { name: "nextMove", type: "object", fields: [str("eyebrow"), str("heading"), list("body", "text"), refs("pathways", ["lifeTransition"]), str("closing"), { name: "cta", type: "callToAction" }, ref("answer", ["faq"])] },
      { name: "closerLook", type: "object", fields: [str("heading"), refs("picks", ["propertyPick"], "Featured picks", "Only approved picks. Empty shows the preview placeholder."), refs("walkthroughs", ["propertyWalkthrough"])] },
      { name: "findYourPlace", type: "object", fields: [str("eyebrow"), str("heading"), list("body", "text"), refs("communities", ["communityGuide"]), list("closing", "text"), ref("answer", ["faq"])] },
      { name: "islanders", type: "object", fields: [str("eyebrow"), str("heading"), list("body", "text"), str("tagline"), { name: "cta", type: "callToAction" }, ref("media", ["mediaReference"])] },
      { name: "perspectives", type: "object", fields: [str("eyebrow"), str("heading"), list("body", "text"), refs("featured", ["article", "caseStudy"]), { name: "cta", type: "callToAction" }, str("newsletter")] },
      { name: "consultation", type: "object", fields: [str("heading"), list("body", "text"), str("subheading"), { name: "cta", type: "callToAction" }] },
      seo,
      ...workflow,
    ],
  },
  {
    name: "advisoryPage",
    title: "Advisory page",
    type: "document",
    description:
      "Buy, Sell, Our Story and similar editorial pages. One document per page with a fixed ID (advisory-buy, advisory-sell). Disciplines are references to the shared discipline documents, never copies.",
    fields: [
      { ...str("title", "Title"), validation: required },
      slug(),
      { ...str("canonicalPath", "Canonical path"), validation: required },
      text("directAnswer", "Direct answer", "Two or three sentences that answer the page's question."),
      { name: "hero", type: "object", fields: [str("heading"), list("body", "text"), list("ctas", "callToAction"), ref("media", ["mediaReference"])] },
      {
        name: "disciplineElaborations",
        title: "Discipline elaborations",
        type: "array",
        description: "Page-specific wording added to a shared discipline. The label and core line stay on the discipline document.",
        of: [{ type: "object", fields: [ref("discipline", ["discipline"]), text("elaboration")] }],
      },
      {
        name: "sections",
        title: "Sections",
        type: "array",
        description: "Ordered. Each has a stable key and a variant that decides how it is laid out.",
        of: [
          {
            type: "object",
            fields: [
              { ...str("key", "Stable key"), validation: required },
              { name: "variant", type: "string", options: { list: ["perspective", "propertyTypes", "capital", "process", "geography", "nextMove", "closerLook", "faqs", "consultation", "text"] }, validation: required },
              str("eyebrow"),
              str("heading"),
              list("body", "text"),
              { name: "cards", title: "Cards or steps", type: "array", of: [{ type: "object", fields: [str("key"), str("title"), text("summary")] }] },
              list("ctas", "callToAction"),
              list("toolLinks", "callToAction", "Calculator links"),
              refs("communities", ["communityGuide"], "Regions and communities"),
              refs("picks", ["propertyPick"], "Approved picks", "Empty hides the collection."),
              refs("walkthroughs", ["propertyWalkthrough"], "Approved films"),
              refs("faqs", ["faq"]),
              ref("media", ["mediaReference"]),
              str("note"),
            ],
          },
        ],
      },
      refs("authors", ["teamMember"], "Authors"),
      list("sources", "url", "Sources"),
      date("reviewedAt", "Reviewed on"),
      seo,
      ...workflow,
    ],
  },
  {
    name: "lifeTransition",
    title: "Life transition (Your Next Move)",
    type: "document",
    description: "General educational content. Never used to infer or target a visitor's personal circumstances (Addendum F).",
    fields: [{ ...str("title", "Title"), validation: required }, slug(), text("summary", "Summary"), list("decisionFactors", "text", "Decision factors"), list("options", "text", "Options and tradeoffs"), refs("disciplines", ["discipline"]), str("pathway", "Pathway", "MOVE, SIMPLIFY, EQUITY, BUILD or RESET"), refs("relatedCommunities", ["communityGuide"]), refs("relatedPicks", ["propertyPick"]), refs("relatedCases", ["caseStudy"]), list("relatedTools", "string", "Related calculators"), refs("faqs", ["faq"]), list("sources", "url"), seo, ...workflow],
  },
  {
    name: "communityGuide",
    title: "Community guide",
    type: "document",
    description: "One canonical guide per destination (Addendum I). Each island is its own entity.",
    fields: [
      { ...str("officialName", "Official destination name"), validation: required },
      slug("officialName"),
      list("alternativeNames", "string", "Alternative names", "For example Upper Captiva for North Captiva Island."),
      { name: "region", title: "Regional classification", type: "string", options: { list: ["South Florida", "Florida Keys", "Florida Gulf Coast Islands"] }, validation: required },
      { name: "coordinates", title: "Geographic coordinates", type: "geopoint" },
      ref("parent", ["communityGuide"], "Parent geographic entity"),
      refs("relatedCommunities", ["communityGuide"], "Related communities"),
      body("introduction", "Geographic introduction"),
      body("lifestyle", "Lifestyle"),
      body("access", "Transportation and access"),
      body("realEstate", "Real estate characteristics"),
      body("ownership", "Ownership considerations"),
      body("construction", "Construction and renovation"),
      body("boating", "Boating"),
      body("insuranceAndMaintenance", "Insurance and maintenance"),
      body("narrative", "Original editorial narrative"),
      { ...body("firsthand", "Firsthand experience"), description: "Only James and Miriam's approved, documented experience." },
      list("sources", "url", "Verified sources"),
      ref("author", ["teamMember"], "Author"),
      { name: "listingSource", title: "Listing source", type: "string", options: { list: ["south-florida feed", "florida-keys feed", "curated, no feed"] }, description: "Gulf Coast islands are curated: no live MLS coverage is implied." },
      refs("relatedPicks", ["propertyPick"], "Related property picks"),
      refs("walkthroughs", ["propertyWalkthrough"], "Walk With Us films"),
      refs("faqs", ["faq"], "FAQs"),
      refs("media", ["mediaReference"], "Approved media"),
      seo,
      ...workflow,
    ],
  },
  {
    name: "propertyPick",
    title: "Property pick",
    type: "document",
    description: "The editorial layer over an authorized listing. Price and availability are never copied here: they come from the listing source.",
    fields: [
      { ...str("listingReference", "Authorized property reference", "Listing ID as issued by its source."), validation: required },
      { name: "listingArea", title: "Listing source", type: "string", options: { list: ["south-florida", "florida-keys", "barrier-islands"] }, validation: required },
      { name: "selectedBy", title: "Selected by", type: "string", options: { list: ["Jim", "Miriam", "Both"] }, validation: required },
      list("categories", "string", "Categories", "Waterfront, lifestyle, architecture, island living, construction potential, investment considerations."),
      text("whySelected", "Why we selected the property"),
      bool("personallyVisited", "Personally visited"),
      date("visitDate", "Actual visit date"),
      text("jimObservations", "Jim's approved observations"),
      text("miriamObservations", "Miriam's approved observations"),
      ref("walkthrough", ["propertyWalkthrough"], "Walk With Us film"),
      ref("community", ["communityGuide"], "Related community"),
      bool("listingBrokerPermission", "Listing broker permission on file"),
      text("permissionNotes", "Permission notes"),
      bool("homepageFeature", "Feature on the homepage"),
      bool("emailFeature", "Feature in an email edition"),
      ...workflow,
    ],
  },
  {
    name: "propertyWalkthrough",
    title: "Property walkthrough (Walk With Us)",
    type: "document",
    description: "Attached to the property's existing page. Never implies a visit without a recorded visit date.",
    fields: [{ ...str("title", "Title"), validation: required }, slug(), { ...str("listingReference", "Authorized property reference"), validation: required }, { ...date("visitDate", "Visit date"), validation: required }, ref("video", ["mediaReference"], "Approved video"), text("captions", "Captions"), body("transcript", "Approved transcript"), text("jimObservations", "Jim's observations"), text("miriamObservations", "Miriam's observations"), ref("community", ["communityGuide"]), bool("ownerPermission", "Owner and listing broker permission on file"), seo, ...workflow],
  },
  {
    name: "article",
    title: "Article (Perspectives)",
    type: "document",
    fields: [{ ...str("title", "Title"), validation: required }, slug(), { name: "column", title: "Column", type: "string", options: { list: ["Worth a Closer Look", "Walk With Us", "Your Next Move", "Through the Eyes of Capital", "The Islanders Home", "From Experience"] } }, text("directAnswer", "Direct answer"), body(), ref("author", ["teamMember"]), date("publishedOn", "Published on"), refs("communities", ["communityGuide"]), refs("faqs", ["faq"]), list("sources", "url"), refs("media", ["mediaReference"]), seo, ...workflow],
  },
  {
    name: "caseStudy",
    title: "Case study",
    type: "document",
    description: "Published only with evidence and consent. No invented results.",
    fields: [{ ...str("title", "Title"), validation: required }, slug(), text("situation"), text("challenge"), text("whatWeRecognized", "What James or Miriam recognized"), text("strategy"), refs("disciplines", ["discipline"]), text("outcome", "The actual outcome"), bool("evidenceOnFile", "Evidence on file"), bool("clientConsent", "Client consent on file"), seo, ...workflow],
  },
  {
    name: "emailEdition",
    title: "Editorial email edition",
    type: "document",
    description: "Perspectives by Jim & Miriam. Prepared for Klaviyo. Nothing is sent without human approval.",
    fields: [{ ...str("subject", "Subject line"), validation: required }, str("preheader", "Preheader"), date("plannedSendDate", "Planned send date"), refs("features", ["article", "propertyPick", "propertyWalkthrough", "lifeTransition", "caseStudy"], "Features", "Each links to its canonical page."), body("introduction", "Introduction"), bool("sendApproved", "Approved to send"), str("klaviyoCampaignId", "Klaviyo campaign ID"), ...workflow],
  },
];

export const schemaTypeNames = schemaTypes.map((t) => t.name);
