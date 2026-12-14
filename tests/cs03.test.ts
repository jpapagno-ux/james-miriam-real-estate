import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { sell } from "@/content/sell";
import seo from "@/content/seo/sell.json";
import { tools } from "@/lib/calculators/definitions";
import { pendingSections } from "@/lib/site";

const root = path.resolve(__dirname, "..");
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const source = norm(readFileSync(path.join(root, "docs/content/CS-03-SELL-PAGE.md"), "utf8"));

// Every string the page shows, gathered from the content record.
const shown: string[] = [
  sell.hero.heading, ...sell.hero.body, ...sell.hero.ctas.map((c) => c.label),
  ...[sell.framework, sell.pricing, sell.marketing, sell.geography, sell.specialist].flatMap((b) => [b.heading, ...b.body]),
  sell.preparation.heading, sell.preparation.note, ...sell.preparation.items.flatMap((i) => [i.title, i.summary]),
  sell.netProceeds.heading, ...sell.netProceeds.body, ...sell.netProceeds.tools.map((t) => t.label),
  sell.process.heading, ...sell.process.steps.flatMap((s) => [s.title, s.summary]),
  sell.faqs.heading, ...sell.faqs.items.flatMap((f) => [f.question, f.answer]),
  sell.consultation.heading, ...sell.consultation.body, sell.consultation.cta.label, sell.consultation.secondary.label,
];

describe("CS-03 editorial compliance", () => {
  it("shows nothing that is not in the approved copy", () => {
    for (const s of shown) expect(source, s).toContain(norm(s));
    expect(source.toLowerCase()).toContain(norm(sell.eyebrow).toLowerCase());
  });
  it("shows every sentence of the approved copy except the two builder instructions", () => {
    const page = norm(shown.join(" "));
    const body = norm(
      readFileSync(path.join(root, "docs/content/CS-03-SELL-PAGE.md"), "utf8")
        .split("\n")
        .filter((l) => !l.startsWith("# Proposed") && !l.startsWith("Eyebrow:"))
        .join(" ")
        .replace(/^#+ /gm, "").replace(/ #+ /g, " ").replace(/\*\*/g, "").replace(/(Primary CTA|Secondary|CTA):/g, "").replace(/\b\d\. /g, "").replace(/(^| )- /g, " "),
    );
    const missing = body.split(/(?<=[.?])\s+/).map((x) => x.trim()).filter((x) => x.length > 12 && !page.includes(x.replace(/:$/, "")));
    const unresolved = missing.filter((m) => !sell.withheld.some((w) => m.includes(norm(w.sentence))) && !m.split(": ").every((part) => page.includes(part.replace(/[.]$/, "")) || page.includes(part)));
    expect(unresolved).toEqual([]);
    expect(sell.withheld).toHaveLength(2);
  });
  it("uses the approved title, description and heading", () => {
    expect(seo.title).toBe("Sell Your Florida Home | James & Miriam Papagno");
    expect(seo.h1).toBe(sell.hero.heading);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(`${seo.productionOrigin}${seo.canonicalPath}`).toBe("https://papagnoteam.com/sell/");
  });
});

describe("CS-03 build rules", () => {
  it("replaces the holding page and reuses the existing seller calculator", () => {
    expect("sell" in pendingSections).toBe(false);
    expect(existsSync(path.join(root, "app/(site)/sell/page.tsx"))).toBe(true);
    expect(tools.filter((t) => /seller/.test(t.slug)).map((t) => t.slug)).toEqual(["seller-net-proceeds"]);
    for (const href of [sell.hero.ctas[1]!.href, sell.netProceeds.tools[0]!.href]) expect(href).toBe("/tools/seller-net-proceeds/");
  });
  it("has six steps and six questions, and no promises", () => {
    expect(sell.process.steps).toHaveLength(6);
    expect(sell.faqs.items).toHaveLength(6);
    expect(shown.join(" ")).not.toMatch(/guaranteed|top dollar|#1|best agent|testimonial/i);
  });
  it("is in the sitemap on the canonical address", () => {
    expect(sitemap().map((e) => e.url)).toContain("https://papagnoteam.com/sell/");
  });
});
