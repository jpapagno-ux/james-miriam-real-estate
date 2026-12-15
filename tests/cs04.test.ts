import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { agentList, agents } from "@/content/agents";
import { ourStory } from "@/content/ourStory";
import seo from "@/content/seo/our-story.json";
import { isBuilt } from "@/lib/routes";
import { domains, pendingSections } from "@/lib/site";
import nextConfig from "../next.config";

const root = path.resolve(__dirname, "..");
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const source = norm(readFileSync(path.join(root, "docs/content/CS-04-OUR-STORY.md"), "utf8"));
const blocks = (b: { heading: string | null; body: string[] }[]) => b.flatMap((x) => [...(x.heading ? [x.heading] : []), ...x.body]);

const story: string[] = [
  ourStory.hero.heading, ourStory.hero.subheading, ...ourStory.hero.body,
  ...blocks([ourStory.perspectives, ourStory.journey, ourStory.connects, ourStory.lifeChanges]),
  ourStory.perspective360.heading, ...ourStory.perspective360.body, ourStory.consultation.heading, ourStory.consultation.cta.label,
  ...[ourStory.perspectives, ourStory.journey, ourStory.connects, ourStory.lifeChanges].flatMap((s) => s.ctas.map((c) => c.label)),
  ...ourStory.journey.entries.map((e) => e.place),
];
const profiles: string[] = agentList.flatMap((a) => [a.name, ...blocks(a.sections), ...blocks(a.planned), ...(a.closing.heading ? [a.closing.heading] : []), ...a.closing.ctas.map((c) => c.label)]);

describe("CS-04 editorial compliance", () => {
  it("shows no narrative that is not in the supplied copy", () => {
    for (const s of [...story, ...profiles]) expect(source, s).toContain(norm(s));
  });
  it("attributes 36 years to James only and invents no dates or credentials", () => {
    const miriam = norm(blocks(agents.miriam.sections).join(" "));
    expect(miriam).not.toMatch(/36|years of experience|award|certified|licensed/i);
    for (const e of ourStory.journey.entries) expect(`${e.place} ${e.relationship}`).not.toMatch(/\b(19|20)\d\d\b/);
    expect(norm(ourStory.hero.body.join(" "))).toContain("James brings 36 years");
  });
  it("keeps the pages in review until the people described approve them", () => {
    expect(ourStory.publicationState).toBe("inReview");
    const urls = sitemap().map((e) => e.url);
    expect(urls).not.toContain("https://papagnoteam.com/our-story/");
    for (const a of agentList) expect(urls).not.toContain(`${domains.origin}${a.path}`);
  });
  it("uses the supplied titles and unique descriptions", () => {
    expect(seo.h1).toBe(ourStory.hero.heading);
    const titles = [seo.title, ...agentList.map((a) => a.seo.title)];
    expect(new Set(titles).size).toBe(3);
    for (const d of [seo.description, ...agentList.map((a) => a.seo.description)]) expect(d.length).toBeLessThanOrEqual(160);
  });
});

describe("CS-04 routes and gating", () => {
  it("has three routes, one profile per person, and keeps the short addresses as redirects", async () => {
    for (const p of ["our-story/page.tsx", "our-story/james-papagno/page.tsx", "our-story/miriam-papagno/page.tsx"]) expect(existsSync(path.join(root, "app/(site)", p))).toBe(true);
    for (const p of ["james/page.tsx", "miriam/page.tsx"]) expect(existsSync(path.join(root, "app/(site)", p))).toBe(false);
    const rules = await nextConfig.redirects!();
    expect(rules.find((r) => r.source === "/james")!.destination).toBe("/our-story/james-papagno/");
    expect(rules.find((r) => r.source === "/miriam")!.destination).toBe("/our-story/miriam-papagno/");
    expect("our-story" in pendingSections).toBe(false);
  });
  it("hides links to pages that are not built", () => {
    expect(isBuilt(null)).toBe(false);
    expect(isBuilt("/buy/")).toBe(true);
    expect(isBuilt("/places/south-florida/")).toBe(true);
    expect(isBuilt("/our-story/james-papagno/")).toBe(true);
    for (const key of Object.keys(pendingSections)) expect(isBuilt(`/${key}/`)).toBe(false);
  });
  it("does not show planned Picks or Walk With Us sections before content exists", () => {
    expect(agents.miriam.planned.map((p) => p._key)).toEqual(["picks", "walk"]);
    expect(readFileSync(path.join(root, "components/agent/AgentProfile.tsx"), "utf8")).not.toContain("agent.planned");
  });
});
