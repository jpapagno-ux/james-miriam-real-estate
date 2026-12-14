import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { home } from "@/content/home";
import { navigation } from "@/content/navigation";
import perspective360 from "@/content/perspective360.json";
import seo from "@/content/seo/home.json";
import { communities, regions } from "@/lib/places";
import { domains, pendingSections, site } from "@/lib/site";
import { areas } from "@/lib/areas";
import { schemaTypeNames, schemaTypes } from "@/sanity/schemaTypes";

const root = path.resolve(__dirname, "..");
const islands = ["Sanibel Island", "Captiva Island", "North Captiva Island", "Useppa Island"];

// Every internal link in editorial content must point at a route that exists.
const routeExists = (href: string) => {
  const parts = href.split("/").filter(Boolean);
  if (parts.length === 0) return true;
  if (parts.length === 1) return parts[0]! in pendingSections || existsSync(path.join(root, "app/(site)", parts[0]!));
  if (parts[0] === "places") return parts.length === 2 ? regions.some((r) => r.slug === parts[1]) : communities.some((c) => c.region === parts[1] && c.slug === parts[2]);
  if (parts[0] === "properties") return existsSync(path.join(root, "app/(site)/properties", parts[1]!));
  if (parts[0] === "tools") return parts.length === 1 || existsSync(path.join(root, "lib/calculators")) ;
  return false;
};

describe("CS-01 homepage content", () => {
  it("has the approved H1 and metadata", () => {
    expect(home.hero.heading).toBe(seo.h1);
    expect(seo.title).toBe("James & Miriam Papagno | South Florida, Keys & Island Real Estate");
    expect(seo.title.length).toBeLessThanOrEqual(70);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(seo.previewRobots).toEqual({ index: false, follow: false });
  });
  it("has six disciplines, each with a buyer and a seller explanation", () => {
    expect(perspective360.disciplines.map((d) => d.label)).toEqual(["Real Estate", "Capital", "Construction", "Development", "Asset Strategy", "Lifestyle"]);
    for (const d of perspective360.disciplines) {
      expect(d.buyer.length).toBeGreaterThan(20);
      expect(d.seller.length).toBeGreaterThan(20);
    }
  });
  it("has six Next Move pathways and three pick kinds, with no invented pick", () => {
    expect(home.nextMove.pathways).toHaveLength(6);
    expect(home.closerLook.picks.kinds.map((k) => k.label)).toEqual(["Jim’s Pick", "Miriam’s Pick", "Our Pick"]);
    expect(home.closerLook.picks.previewNote).toMatch(/No property has been selected/);
    expect(home.closerLook.walk.previewNote).toMatch(/No film has been recorded/);
  });
  it("names all four Gulf Coast islands in the gateway and in The Islanders Home", () => {
    const gulf = home.findYourPlace.regions.find((r) => r.area === "barrier-islands")!;
    expect(gulf.places.map((p) => p.name)).toEqual(islands);
    expect(gulf.title).toBe("Florida’s Gulf Coast Islands");
    const story = home.islanders.body.join(" ");
    for (const name of ["Sanibel", "Captiva", "North Captiva", "Useppa Island"]) expect(story).toContain(name);
    for (const name of islands) expect(seo.serviceAreas).toContain(name);
  });
  it("links only to routes that exist", () => {
    const links = [
      ...home.hero.ctas,
      home.perspective.whyBuy.cta,
      home.perspective.whySell.cta,
      home.nextMove.cta,
      ...home.findYourPlace.regions.flatMap((r) => [r.cta, ...r.places]),
      home.islanders.cta,
      home.perspectives.cta,
      ...home.perspectives.columns.filter((c) => c.href).map((c) => ({ href: c.href! })),
      home.consultation.cta,
      ...navigation.primary,
      ...navigation.secondary,
      navigation.cta,
    ];
    for (const l of links) expect(routeExists(l.href), l.href).toBe(true);
  });
});

describe("CS-01 navigation and geography", () => {
  it("uses the consolidated primary navigation", () => {
    expect(navigation.primary.map((n) => n.label)).toEqual(["Buy", "Sell", "Next Move", "Properties", "Places", "Our Story"]);
    expect(navigation.cta.label).toBe("Let’s Talk");
    expect(navigation.secondary.map((n) => n.href)).toEqual(expect.arrayContaining(["/perspectives/", "/tools/", "/islanders-home/"]));
  });
  it("shows Florida Gulf Coast Islands, never Barrier Islands, and keeps the URLs", () => {
    expect(areas["barrier-islands"].name).toBe("Florida Gulf Coast Islands");
    expect(areas["barrier-islands"].href).toBe("/properties/barrier-islands/");
    expect(regions.find((r) => r.slug === "barrier-islands")!.name).toMatch(/Gulf Coast Islands/);
    expect(communities.filter((c) => c.region === "barrier-islands").map((c) => c.name)).toEqual(islands);
    expect(communities.find((c) => c.slug === "north-captiva")!.altNames).toContain("Upper Captiva");
    for (const dir of ["app", "components", "content"]) {
      const walk = (d: string): string[] => require("node:fs").readdirSync(d, { withFileTypes: true }).flatMap((e: { name: string; isDirectory: () => boolean }) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
      for (const f of walk(path.join(root, dir))) {
        // One exception: the owner-approved CS-03 Sell copy says "Gulf Coast and barrier islands"
        // in a sentence that also names all four islands, which Addendum I allows. Flagged in
        // the CS-03 report for the owner.
        if (f.endsWith(path.join("content", "sell.ts"))) {
          expect(readFileSync(f, "utf8").match(/barrier islands/gi)).toHaveLength(1);
          continue;
        }
        expect(readFileSync(f, "utf8"), f).not.toMatch(/Barrier Islands|barrier islands/);
      }
    }
  });
  it("keeps one guide per place", () => {
    expect(new Set(communities.map((c) => `${c.region}/${c.slug}`)).size).toBe(communities.length);
    expect(communities).toHaveLength(15);
  });
});

describe("Sanity schema foundation", () => {
  it("defines the seventeen types Addendum H lists", () => {
    expect(schemaTypeNames.sort()).toEqual(
      ["siteSettings", "navigation", "homepage", "advisoryPage", "discipline", "teamMember", "lifeTransition", "communityGuide", "propertyPick", "propertyWalkthrough", "article", "caseStudy", "faq", "mediaReference", "callToAction", "seoMetadata", "emailEdition"].sort(),
    );
  });
  it("never stores listing price or availability in a property pick", () => {
    const pick = schemaTypes.find((t) => t.name === "propertyPick")!;
    expect(pick.fields.map((f) => f.name)).not.toEqual(expect.arrayContaining(["price"]));
    expect(pick.fields.some((f) => /price|status|availability/i.test(f.name) && f.name !== "publicationState")).toBe(false);
  });
  it("gives every document a publication state", () => {
    for (const t of schemaTypes.filter((t) => t.type === "document" && !["siteSettings", "navigation"].includes(t.name))) expect(t.fields.map((f) => f.name), t.name).toContain("publicationState");
  });
});

describe("domains", () => {
  it("uses papagnoteam.com as the one production address", () => {
    expect(domains.origin).toBe("https://papagnoteam.com");
    expect(seo.productionOrigin).toBe(domains.origin);
    expect(domains.redirects).toContain("papagno.team");
    expect(Object.values(domains.individuals)).toEqual(["james.papagnoteam.com", "miriam.papagnoteam.com"]);
  });
  it("is not marked connected until launch is approved", () => {
    expect(domains.connected).toBe(false);
  });
});

describe("contact details and brokerage logo", () => {
  it("lists James and Miriam with the details supplied", () => {
    expect(site.people.map((p) => [p.name, p.phone, p.email])).toEqual([
      ["James Papagno", "561.479.6355", "jpapagno@bhsusa.com"],
      ["Miriam Papagno", "305.803.2323", "mgilmore@bhsusa.com"],
    ]);
    for (const p of site.people) expect(p.phoneHref).toBe("tel:+1" + p.phone.replace(/\D/g, ""));
    expect(site.people[1]!.language).toBe("Se habla español");
  });
  it("shows an NMLS ID only where one was supplied, and no mortgage company name", () => {
    expect(site.people.map((p) => p.nmls)).toEqual(["461234", null]);
    for (const dir of ["app", "components", "content", "lib"]) {
      const walk = (d: string): string[] => require("node:fs").readdirSync(d, { withFileTypes: true }).flatMap((e: { name: string; isDirectory: () => boolean }) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
      for (const f of walk(path.join(root, dir))) expect(readFileSync(f, "utf8"), f).not.toMatch(/True Mortgage/i);
    }
  });
  it("lists the South Miami and South Pointe offices", () => {
    expect(site.offices.map((o) => o.lines.join(", "))).toEqual(["7500 Red Road, Suite A, South Miami, FL 33143", "40 South Pointe Drive, Suite 110, Miami Beach, FL 33139"]);
  });
  it("shows the web address as supplied and has the logo file", () => {
    expect(domains.display).toBe("www.PapagnoTeam.com");
    expect(existsSync(path.join(root, "public/brand/brown-harris-stevens-mark.png"))).toBe(true);
  });
});
