import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buy } from "@/content/buy";
import perspective360 from "@/content/perspective360.json";
import seo from "@/content/seo/buy.json";
import homeSeo from "@/content/seo/home.json";
import { tools } from "@/lib/calculators/definitions";
import { communities, regions } from "@/lib/places";
import { pendingSections } from "@/lib/site";
import { schemaTypes } from "@/sanity/schemaTypes";

const root = path.resolve(__dirname, "..");
const routeExists = (href: string) => {
  const parts = href.split("/").filter(Boolean);
  if (parts.length === 0) return true;
  if (parts.length === 1) return parts[0]! in pendingSections || existsSync(path.join(root, "app/(site)", parts[0]!, "page.tsx"));
  if (parts[0] === "places") return parts.length === 2 ? regions.some((r) => r.slug === parts[1]) : communities.some((c) => c.region === parts[1] && c.slug === parts[2]);
  if (parts[0] === "tools") return tools.some((t) => t.slug === parts[1]);
  if (parts[0] === "properties") return existsSync(path.join(root, "app/(site)/properties", parts[1]!));
  return false;
};

describe("CS-02 buyer page content", () => {
  it("is one stable advisoryPage record, in review until the copy is approved", () => {
    expect(buy._id).toBe("advisory-buy");
    expect(buy._type).toBe("advisoryPage");
    expect(buy.canonicalPath).toBe("/buy/");
    expect(buy.publicationState).toBe("inReview");
  });
  it("has the approved H1 and unique metadata", () => {
    expect(buy.hero.heading).toBe(seo.h1);
    expect(seo.title.length).toBeLessThanOrEqual(70);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(seo.title).not.toBe(homeSeo.title);
    expect(seo.description).not.toBe(homeSeo.description);
    expect(seo.previewRobots).toEqual({ index: false, follow: false });
    expect(seo.productionOrigin).toBe(homeSeo.productionOrigin);
  });
  it("elaborates each shared discipline without repeating its label or core line", () => {
    const ids = perspective360.disciplines.map((d) => d.id);
    expect(Object.keys(buy.perspective.elaborations).sort()).toEqual([...ids].sort());
    const source = readFileSync(path.join(root, "content/buy.ts"), "utf8");
    for (const d of perspective360.disciplines) expect(source, d.label).not.toContain(d.buyer);
  });
  it("has six property types, three calculators, five steps and eight questions", () => {
    expect(buy.propertyTypes.items).toHaveLength(6);
    expect(buy.capital.tools).toHaveLength(3);
    expect(buy.process.steps.map((s) => s.title)).toEqual(["Understand", "Discover", "Evaluate", "Negotiate", "Execute"]);
    expect(buy.faqs.items).toHaveLength(8);
    expect(new Set(buy.faqs.items.map((f) => f._key)).size).toBe(8);
  });
  it("names every required place and links each to its one canonical guide", () => {
    const names = buy.geography.regions.flatMap((r) => r.places.map((p) => p.name)).join(" | ");
    for (const n of ["Miami", "South Miami", "Pinecrest", "Fort Lauderdale", "Sanibel Island", "Captiva Island", "North Captiva Island", "Useppa Island"]) expect(names).toContain(n);
    expect(buy.geography.regions.map((r) => r.title)).toContain("Florida Keys");
    const hrefs = buy.geography.regions.flatMap((r) => r.places.map((p) => p.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
  it("shows no pick or film, and no figures", () => {
    expect(buy.closerLook.previewNote).toMatch(/No picks or films have been approved/);
    const capital = buy.capital.body.join(" ");
    expect(capital).not.toMatch(/\$|\d+%/);
  });
  it("links only to routes that exist", () => {
    const links = [...buy.hero.ctas, buy.propertyTypes.cta, ...buy.capital.tools, ...buy.geography.regions.flatMap((r) => [r.cta, ...r.places]), buy.geography.more, buy.nextMove.cta, buy.consultation.cta];
    for (const l of links) expect(routeExists(l.href), l.href).toBe(true);
    expect(existsSync(path.join(root, "app/(site)/buy/page.tsx"))).toBe(true);
    expect("buy" in pendingSections).toBe(false);
  });
});

describe("advisoryPage schema", () => {
  const page = schemaTypes.find((t) => t.name === "advisoryPage")!;
  const names = page.fields.map((f) => f.name);
  it("carries the CS-02 content contract", () => {
    for (const f of ["title", "slug", "canonicalPath", "hero", "disciplineElaborations", "sections", "authors", "sources", "reviewedAt", "seo", "publicationState"]) expect(names, f).toContain(f);
  });
  it("still defines seventeen types", () => {
    expect(schemaTypes).toHaveLength(17);
  });
});
