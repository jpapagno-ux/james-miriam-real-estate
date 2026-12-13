import type { Homepage } from "./types";

// HOMEPAGE CONTENT. Source: CS-01 Document 2, approved homepage copy (Addendum I revision),
// 13 December 2026. The wording is James and Miriam's approved copy and is not edited here.
// This file is the single editorial source for the homepage until Sanity is connected,
// when it is imported as the "homepage" document and this file is deleted
// (docs/content/sanity-migration.md).

const proposed = "proposed" as const; // AEO answers await editorial review before publication

export const home: Homepage = {
  _id: "homepage",
  _type: "homepage",
  publicationState: "approved",
  copySource: "CS-01 Document 2 (Addendum I revision), 13 December 2026",

  hero: {
    heading: "Experience Changes Your Perspective.",
    subheading: "36 years. Many disciplines. One objective: yours.",
    body: [
      "Buying or selling a home involves more than the property itself. It involves decisions about lifestyle, capital, timing, opportunity and what comes next.",
      "James and Miriam Papagno bring a broader perspective to those decisions, combining professional experience with firsthand knowledge of South Florida, the Florida Keys and Florida’s Gulf Coast islands.",
    ],
    ctas: [
      { _key: "buy", label: "Buy With Us", href: "/buy/" },
      { _key: "sell", label: "Sell With Us", href: "/sell/" },
    ],
    media: { _key: "hero", brief: "South Florida waterfront at dusk: photograph or short film", ratio: "cinema" },
  },

  perspective: {
    eyebrow: "The 360° Perspective",
    heading: "Real Estate From More Than One Side of the Table.",
    body: [
      "James’s 36 years of professional experience span real estate, mortgage lending, financing structures, construction, development, asset management, investment and sales.",
      "Together, James and Miriam bring the personal perspective of having lived, owned property and relocated throughout South Florida and its islands.",
      "We look beyond the immediate transaction to understand the bigger picture.",
    ],
    selectorLegend: "See how each discipline helps",
    whyBuy: {
      title: "Why Buy With Us?",
      heading: "See Beyond the Property.",
      body: [
        "Finding the property is only part of the decision. Understanding its value, financing, ownership costs, potential and suitability for your lifestyle is equally important.",
        "We help you see beyond the property.",
      ],
      cta: { _key: "buy", label: "Buy With Us", href: "/buy/" },
      media: { _key: "why-buy", brief: "Interior looking out to the water at dusk", ratio: "portrait" },
      answer: {
        _key: "aeo-buyers",
        question: "How do James and Miriam help buyers?",
        answer:
          "They combine property search and negotiation with consideration of financing, condition, ownership costs and lifestyle; specialized determinations require qualified professionals.",
        status: proposed,
      },
    },
    whySell: {
      title: "Why Sell With Us?",
      heading: "Position the Property. Understand the Buyer.",
      body: [
        "Selling well begins long before your property reaches the market.",
        "Understanding the likely buyer, preparing the property, positioning its value and negotiating the right terms all contribute to a successful sale.",
        "We look at your property from more than one side of the table.",
      ],
      cta: { _key: "sell", label: "Sell With Us", href: "/sell/" },
      media: { _key: "why-sell", brief: "Waterfront terrace of a home prepared for sale", ratio: "portrait" },
      answer: {
        _key: "aeo-sellers",
        question: "How do James and Miriam help sellers?",
        answer: "They help evaluate preparation, positioning, buyer considerations, marketing, offers and transaction execution.",
        status: proposed,
      },
    },
  },

  nextMove: {
    eyebrow: "What’s Your Next Move?",
    heading: "Life changes. So do your real estate needs.",
    body: [
      "More space. Less house. Living together. Moving closer to the water. A new beginning.",
      "Sometimes the decision is to move. Sometimes it is to stay, renovate, simplify or reconsider how your property fits into your life.",
      "Whatever is changing, we can help you explore your options.",
    ],
    pathways: [
      { _key: "more-space-less-house", slug: "more-space-less-house", title: "More Space. Less House.", summary: "Upsizing, downsizing, empty nests and simplifying ownership." },
      { _key: "living-together", slug: "living-together", title: "Living Together.", summary: "Children, parents, in-laws and multigenerational households." },
      { _key: "lifestyle-and-relocation", slug: "lifestyle-and-relocation", title: "A Different Lifestyle.", summary: "Relocation, retirement, second homes, waterfront and island living." },
      { _key: "new-beginnings", slug: "new-beginnings", title: "A New Beginning.", summary: "Separation, divorce and changing household circumstances." },
      { _key: "estate-and-inherited-property", slug: "estate-and-inherited-property", title: "When Life Changes.", summary: "Loss of a loved one, inherited property and estate transitions." },
      { _key: "equity-build-or-renovate", slug: "equity-build-or-renovate", title: "Stay. Sell. Or Solve?", summary: "Property equity, renovation, construction and investment decisions." },
    ],
    closing: "Sometimes the right real estate decision isn’t another transaction.",
    cta: { _key: "next-move", label: "Explore Your Next Move", href: "/next-move/" },
    answer: {
      _key: "aeo-next-move",
      question: "Can James and Miriam help if I am not sure whether to move?",
      answer: "Your Next Move explores staying, renovating, selling and relocating, with relevant tools and optional consultation.",
      status: proposed,
    },
  },

  closerLook: {
    heading: "Worth a Closer Look.",
    picks: {
      title: "Jim & Miriam’s Picks",
      tagline: "Not every property. Just the ones worth a closer look.",
      body: [
        "We don’t feature every property we come across. Just the ones that give us something interesting to talk about.",
        "Sometimes it’s the architecture. Sometimes it’s the location, the lifestyle or the possibilities that aren’t immediately obvious.",
        "Discover the properties that have caught our attention and why.",
      ],
      kinds: [
        { _key: "jim", label: "Jim’s Pick", focus: "Property, capital, construction and opportunity." },
        { _key: "miriam", label: "Miriam’s Pick", focus: "Design, lifestyle, livability and personal experience." },
        { _key: "both", label: "Our Pick", focus: "Properties we both believe deserve a closer look." },
      ],
      previewNote: "Private preview. No property has been selected yet.",
    },
    walk: {
      title: "Walk With Us",
      tagline: "Two perspectives. One property.",
      body: [
        "Join us as we personally explore selected homes, sharing our observations about design, lifestyle, construction, ownership and potential.",
        "See the property through our eyes.",
      ],
      media: { _key: "walk", brief: "Walk With Us film", ratio: "wide" },
      previewNote: "Private preview. No film has been recorded yet.",
    },
  },

  findYourPlace: {
    eyebrow: "Find Your Place",
    heading: "From Miami to the Islands.",
    body: [
      "Florida offers remarkably different ways to live.",
      "From the energy of Miami and the waterways of Fort Lauderdale to the established communities of South Miami and Pinecrest, the Florida Keys and the distinctive island lifestyles of Sanibel, Captiva, North Captiva and Useppa Island.",
      "Different places. Different lifestyles. One 360° Perspective.",
    ],
    regions: [
      {
        _key: "south-florida",
        area: "south-florida",
        title: "South Florida",
        summary: "Metropolitan living, established residential communities, waterfront residences and distinctive estate homes.",
        places: [
          { name: "Miami", href: "/places/south-florida/miami/" },
          { name: "South Miami", href: "/places/south-florida/south-miami/" },
          { name: "Pinecrest", href: "/places/south-florida/pinecrest/" },
          { name: "Fort Lauderdale", href: "/places/south-florida/fort-lauderdale/" },
          { name: "The Isles and Waterways of Fort Lauderdale", href: "/places/south-florida/fort-lauderdale-isles-and-waterways/" },
        ],
        cta: { _key: "sf", label: "Explore South Florida", href: "/properties/south-florida/" },
      },
      {
        _key: "florida-keys",
        area: "florida-keys",
        title: "The Florida Keys",
        summary: "Waterfront homes, boating, island communities and a different rhythm of everyday life.",
        places: [
          { name: "Key Largo", href: "/places/florida-keys/key-largo/" },
          { name: "Islamorada", href: "/places/florida-keys/islamorada/" },
          { name: "Marathon", href: "/places/florida-keys/marathon/" },
          { name: "Summerland Key", href: "/places/florida-keys/summerland-key/" },
          { name: "Lower Keys", href: "/places/florida-keys/lower-keys/" },
          { name: "Key West", href: "/places/florida-keys/key-west/" },
        ],
        cta: { _key: "fk", label: "Explore the Florida Keys", href: "/properties/florida-keys/" },
      },
      {
        _key: "gulf-coast-islands",
        area: "barrier-islands",
        title: "Florida’s Gulf Coast Islands",
        summary: "From Gulf-front residences to secluded island homes, discover four distinctive island communities.",
        places: [
          { name: "Sanibel Island", href: "/places/barrier-islands/sanibel/" },
          { name: "Captiva Island", href: "/places/barrier-islands/captiva/" },
          { name: "North Captiva Island", href: "/places/barrier-islands/north-captiva/" },
          { name: "Useppa Island", href: "/places/barrier-islands/useppa-island/" },
        ],
        cta: { _key: "gci", label: "Explore the Gulf Coast Islands", href: "/places/barrier-islands/" },
      },
    ],
    closing: [
      "We know many of these communities not simply through real estate, but through our own experiences of living, owning, building and relocating throughout Florida.",
      "Let us help you discover the lifestyle that feels right for you.",
    ],
    answer: {
      _key: "aeo-where",
      question: "Where do James and Miriam work?",
      answer:
        "South Florida, including Miami, South Miami, Pinecrest and Fort Lauderdale, the Florida Keys, and Sanibel Island, Captiva Island, North Captiva Island and Useppa Island, subject to brokerage service coverage.",
      status: proposed,
    },
  },

  islanders: {
    eyebrow: "The Islanders Home™",
    heading: "A Different Rhythm. A Different Perspective.",
    body: [
      "Island living isn’t simply about owning a home near the water. It’s about understanding how the water shapes everyday life.",
      "Our own journey has taken us from living on Summerland Key to more than six years with a second home on Useppa Island, and now to building our next home on North Captiva.",
      "We’ve experienced the pleasures, the practicalities and the challenges of island ownership.",
      "From the Florida Keys to Sanibel, Captiva, North Captiva and Useppa Island, every island offers a different experience.",
      "Access, boating, construction, maintenance and the realities of daily life all deserve consideration before choosing an island home.",
    ],
    tagline: "Island living. From people who live it.",
    cta: { _key: "islanders", label: "Explore Island Living", href: "/islanders-home/" },
    media: { _key: "islanders", brief: "Gulf Coast island from the air: beach, mangrove and open Gulf", ratio: "cinema" },
  },

  perspectives: {
    eyebrow: "Perspectives",
    heading: "From Experience.",
    body: [
      "Real situations. Thoughtful strategies. Practical perspectives.",
      "Explore our stories, property discoveries, professional experiences and observations about buying, selling, building and living in Florida.",
    ],
    columns: [
      { _key: "eyes-of-capital", title: "Through the Eyes of Capital", summary: "Understanding the financial and strategic considerations behind real estate decisions." },
      { _key: "from-experience", title: "From Experience", summary: "Actual situations, challenges, strategies and verified outcomes." },
      { _key: "tools", title: "Tools of the Trade", summary: "Practical calculators to help you explore ownership costs, seller proceeds, investment returns and island ownership.", href: "/tools/" },
      { _key: "closer-look", title: "Worth a Closer Look", summary: "Our personally selected properties and original observations." },
      { _key: "walk-with-us", title: "Walk With Us", summary: "Property films and firsthand experiences." },
      { _key: "next-move", title: "Your Next Move", summary: "Exploring the real estate decisions that accompany life’s changes.", href: "/next-move/" },
    ],
    cta: { _key: "perspectives", label: "Explore Perspectives", href: "/perspectives/" },
    newsletter: "Join us for property discoveries, Florida lifestyle stories and practical real estate perspectives.",
    previewNote: "Private preview. Newsletter sign-up is not connected yet.",
    media: { _key: "perspectives", brief: "Lead image for the first Perspectives edition", ratio: "portrait" },
  },

  consultation: {
    heading: "Complex Situation? No Worries.",
    body: [
      "Real estate doesn’t always follow a straight line.",
      "Whether you’re buying, selling, relocating, building, investing or working through a significant life transition, experience can help you understand the options.",
      "We believe the conversation should begin with your objectives, not simply a property.",
    ],
    subheading: "Let’s Talk About What’s Next.",
    names: "James & Miriam Papagno",
    brokerage: "Brown Harris Stevens",
    language: "Se habla español.",
    cta: { _key: "talk", label: "Let’s Talk", href: "/contact/" },
  },
};
