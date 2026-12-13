// NAVIGATION CONTENT (Addendum G, Sitemap V2.0, and Addendum I). Becomes the "navigation"
// document in Sanity. Visible labels change here; URLs are preserved.

export type NavLink = { _key: string; label: string; href: string };

export const navigation = {
  _id: "navigation",
  _type: "navigation",
  primary: [
    { _key: "buy", label: "Buy", href: "/buy/" },
    { _key: "sell", label: "Sell", href: "/sell/" },
    { _key: "next-move", label: "Next Move", href: "/next-move/" },
    { _key: "properties", label: "Properties", href: "/properties/" },
    { _key: "places", label: "Places", href: "/places/" },
    { _key: "our-story", label: "Our Story", href: "/our-story/" },
  ] as NavLink[],
  cta: { _key: "talk", label: "Let’s Talk", href: "/contact/" } as NavLink,
  // Reached from contextual links, the mobile menu and the footer, not the top bar.
  secondary: [
    { _key: "islanders-home", label: "The Islanders Home™", href: "/islanders-home/" },
    { _key: "perspectives", label: "Perspectives", href: "/perspectives/" },
    { _key: "tools", label: "Tools of the Trade™", href: "/tools/" },
    { _key: "case-studies", label: "Case Studies", href: "/case-studies/" },
  ] as NavLink[],
  islandersFeature: {
    kicker: "The Islanders Home™",
    title: "A different rhythm.",
    summary: "Island living, from people who live it.",
    href: "/islanders-home/",
  },
};
