import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { home } from "@/content/home";
import { nextMove, pathwayCards, transitions } from "@/content/nextMove";
import seo from "@/content/seo/next-move.json";
import buySeo from "@/content/seo/buy.json";
import homeSeo from "@/content/seo/home.json";
import sellSeo from "@/content/seo/sell.json";
import { tools } from "@/lib/calculators/definitions";
import { showIslanders } from "@/lib/release";
import { isBuilt } from "@/lib/routes";
import { pendingSections, primaryNav, secondaryNav } from "@/lib/site";
import sitemap from "@/app/sitemap";
import { schemaTypes } from "@/sanity/schemaTypes";

const root = path.resolve(__dirname, "..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");
// Same words, whatever the quote style or spacing.
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const source = norm(read("docs/content/CS-05-NEXT-MOVE.md"));
const approved = ["more-space-less-house", "living-together", "lifestyle-and-relocation", "new-beginnings", "estate-and-inherited-property", "equity-build-or-renovate"];

describe("CS-05 routes", () => {
  it("builds the landing page and exactly the six approved pathways", () => {
    expect("next-move" in pendingSections).toBe(false);
    expect(existsSync(path.join(root, "app/(site)/next-move/page.tsx"))).toBe(true);
    expect(transitions.map((t) => t.slug)).toEqual(approved);
    expect(pathwayCards.map((p) => p.slug)).toEqual(approved);
    for (const t of transitions) expect(t.canonicalPath).toBe(`/next-move/${t.slug}/`);
  });
  it("has no assessment route and none of the superseded ten-category routes", () => {
    const page = read("app/(site)/next-move/[pathway]/page.tsx");
    expect(page).toContain("export const dynamicParams = false");
    expect(existsSync(path.join(root, "app/(site)/next-move/assessment"))).toBe(false);
    expect(existsSync(path.join(root, "app/(site)/complex-situations"))).toBe(false);
  });
  it("puts Next Move back in the six-item menu", () => {
    expect(primaryNav.map((n) => n.label)).toEqual(["Buy", "Sell", "Next Move", "Properties", "Places", "Our Story"]);
    expect(isBuilt("/next-move/")).toBe(true);
  });
});

describe("CS-05 copy", () => {
  it("uses the approved headings", () => {
    expect(nextMove.hero.heading).toBe("What’s Your Next Move?");
    expect(transitions.map((t) => t.title)).toEqual(["More Space. Less House.", "Living Together", "A Different Lifestyle", "A New Beginning", "When Life Changes", "Stay. Sell. Or Solve?"]);
  });
  it("takes every sentence from the approved source", () => {
    const sentences = [nextMove.hero.subheading, ...nextMove.hero.body, nextMove.hero.ctas[0]!.label, ...transitions.flatMap((t) => [t.directAnswer, ...t.options, ...t.local, t.cta.label, ...t.faqs.flatMap((f) => [f.question, f.answer])])];
    for (const s of sentences) expect(source, s).toContain(norm(s));
  });
  it("takes every decision factor from the approved source", () => {
    const lower = source.toLowerCase();
    for (const t of transitions) for (const f of t.decisionFactors) expect(lower, `${t.slug}: ${f}`).toContain(norm(f).toLowerCase());
  });
  it("shows no builder instruction", () => {
    const shown = norm(JSON.stringify(transitions.map(({ withheld, ...rest }) => rest)) + JSON.stringify(nextMove));
    for (const phrase of ["avoid steering", "No targeted marketing", "Avoid predictions", "only where working", "if available", "where live"]) expect(shown).not.toContain(phrase);
  });
  it("gives each pathway two questions with unique keys", () => {
    for (const t of transitions) {
      expect(t.faqs).toHaveLength(2);
      expect(new Set(t.faqs.map((f) => f._key)).size).toBe(2);
    }
  });
  it("uses the homepage's six pathways for the cards, one source", () => {
    expect(pathwayCards).toBe(home.nextMove.pathways);
  });
  it("makes no figure, rate, approval or outcome claim", () => {
    const text = JSON.stringify(transitions.map(({ withheld, ...rest }) => rest)) + JSON.stringify(nextMove.hero);
    expect(text).not.toMatch(/\$|\d+\s?%|guarantee|pre-?approv|we will sell|testimonial/i);
  });
});

describe("CS-05 links and tools", () => {
  const calculatorSlugs = tools.map((t) => t.slug);
  it("links only to calculators that exist, and copies none", () => {
    for (const t of transitions) for (const slug of t.relatedTools) expect(calculatorSlugs, `${t.slug}: ${slug}`).toContain(slug);
    expect(tools).toHaveLength(4);
    expect(existsSync(path.join(root, "lib/calculators/loan.ts"))).toBe(false);
  });
  it("shows a related link only when its page is built", () => {
    for (const l of [...nextMove.perspective.links, ...transitions.flatMap((t) => t.related)]) expect(isBuilt(l.href), String(l.href)).toBe(true);
    for (const c of [nextMove.hero.ctas[0]!, nextMove.consultation.cta, ...transitions.map((t) => t.cta)]) expect(c.href).toBe("/contact/");
  });
  it("links to no Loan Studio page, and records why", () => {
    const text = JSON.stringify(transitions.map(({ withheld, ...rest }) => rest)) + JSON.stringify(nextMove);
    expect(text).not.toMatch(/loan studio|\/loan|\/financing/i);
    expect(transitions.find((t) => t.slug === "equity-build-or-renovate")!.withheld.map((w) => w.reason).join(" ")).toMatch(/No Loan Studio route/);
  });
});

describe("CS-05 search and answer engines", () => {
  it("has seven unique titles and descriptions within length", () => {
    expect(seo.pages).toHaveLength(7);
    const others = [homeSeo, buySeo, sellSeo];
    expect(new Set([...seo.pages, ...others].map((p) => p.title)).size).toBe(10);
    expect(new Set([...seo.pages, ...others].map((p) => p.description)).size).toBe(10);
    for (const p of seo.pages) {
      expect(p.title.length, p.route).toBeLessThanOrEqual(70);
      expect(p.description.length, p.route).toBeLessThanOrEqual(160);
      expect(p.schema).toEqual(["WebPage", "BreadcrumbList"]);
    }
    expect(seo.productionOrigin).toBe(homeSeo.productionOrigin);
  });
  it("matches the titles and descriptions in the approved package", () => {
    const pkg = JSON.parse(read("docs/content/CS-05-SEO-AEO.json")) as { pages: { route: string; title: string; description: string }[] };
    expect(seo.pages.map(({ route, title, description }) => ({ route, title, description }))).toEqual(pkg.pages.map(({ route, title, description }) => ({ route, title, description })));
  });
  it("stays out of search and out of the sitemap while in review", () => {
    for (const r of [nextMove, ...transitions]) expect(r.publicationState).toBe("inReview");
    for (const f of ["app/(site)/next-move/page.tsx", "app/(site)/next-move/[pathway]/page.tsx"]) expect(read(f)).toMatch(/robots: \{ index: false, follow: false \}/);
    expect(sitemap().map((e) => e.url).join(" ")).not.toContain("/next-move");
  });
  it("asserts WebPage and BreadcrumbList only, with no FAQ markup", () => {
    for (const f of ["app/(site)/next-move/page.tsx", "app/(site)/next-move/[pathway]/page.tsx"]) {
      expect(read(f)).toContain('"@type": "WebPage"');
      expect(read(f)).not.toMatch(/FAQPage|AggregateRating|Review"/);
    }
  });
});

describe("CS-05 content architecture", () => {
  it("adds no schema type and fits the existing lifeTransition document", () => {
    expect(schemaTypes).toHaveLength(17);
    const names = schemaTypes.find((t) => t.name === "lifeTransition")!.fields.map((f) => f.name);
    for (const f of ["title", "slug", "decisionFactors", "options", "relatedTools", "faqs", "sources", "seo", "publicationState"]) expect(names, f).toContain(f);
    for (const t of transitions) expect(t._id).toBe(`life-transition-${t.slug}`);
    expect(nextMove._id).toBe("advisory-next-move");
  });
  it("collects nothing: no form, advisor or tracking on these pages", () => {
    for (const f of ["app/(site)/next-move/page.tsx", "app/(site)/next-move/[pathway]/page.tsx", "components/nextmove/index.tsx"]) expect(read(f)).not.toMatch(/<form|<input|AskAdvisor|gtag|dataLayer|use client/);
  });
});

describe("The Islanders Home is off (owner instruction, 30 December 2026)", () => {
  it("is off by default and in no menu", () => {
    expect(showIslanders).toBe(false);
    expect(isBuilt("/islanders-home/")).toBe(false);
    expect([...primaryNav, ...secondaryNav].map((n) => n.href)).not.toContain("/islanders-home/");
  });
  it("is gated on the homepage, in the header, on Buy and as a holding page", () => {
    expect(read("app/(site)/page.tsx")).toContain("{showIslanders ? <IslandersHomeFeature");
    expect(read("components/Header.tsx")).toContain("const islandersReady = showIslanders &&");
    expect(read("components/home/index.tsx")).toContain("content.more && isBuilt(content.more.href)");
    expect(read("app/(site)/[section]/page.tsx")).toContain('showIslanders || section !== "islanders-home"');
  });
  it("is not mentioned on any Next Move page", () => {
    expect(JSON.stringify(transitions.map(({ withheld, ...rest }) => rest)) + JSON.stringify(nextMove)).not.toMatch(/islander/i);
  });
});
