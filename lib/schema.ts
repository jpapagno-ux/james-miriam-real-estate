import { domains, site } from "@/lib/site";

// Stable identifiers for the website, the team, each advisor and the brokerage (DA-01 §6).
// They always use the one canonical address, so every page describes the same entities.
// The brokerage is named as an employer only. No office, rating or review is asserted, and
// the team is described as part of the brokerage, never as a brokerage itself.
const o = domains.origin;
export const ids = {
  website: `${o}/#website`,
  team: `${o}/#team`,
  brokerage: `${o}/#brokerage`,
  james: `${o}/our-story/james-papagno/#person`,
  miriam: `${o}/our-story/miriam-papagno/#person`,
} as const;

export const brokerageNode = { "@type": "Organization", "@id": ids.brokerage, name: site.brokerage };

export function personNode(key: "james" | "miriam") {
  const p = site.people.find((x) => x.key === key)!;
  return {
    "@type": "Person",
    "@id": ids[key],
    name: p.name,
    url: `${o}${domains.agentPaths[key]}`,
    telephone: p.phone,
    email: p.email,
    jobTitle: "Real Estate Associate",
    worksFor: { "@id": ids.brokerage },
    memberOf: { "@id": ids.team },
    knowsLanguage: ["en", "es"],
  };
}

export const teamNode = {
  "@type": "Organization",
  "@id": ids.team,
  name: site.team,
  url: `${o}/`,
  description: `Real estate advisors with ${site.brokerage}.`,
  member: [{ "@id": ids.james }, { "@id": ids.miriam }],
};

export const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${o}${it.path}` })),
});
