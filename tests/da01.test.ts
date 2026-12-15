import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { agentStructuredData } from "@/components/agent/AgentProfile";
import { agentList, agents } from "@/content/agents";
import { ids } from "@/lib/schema";
import { domains, pendingSections, site } from "@/lib/site";
import nextConfig from "../next.config";

const root = path.resolve(__dirname, "..");

describe("DA-01 domain architecture", () => {
  it("redirects every other host to a fixed target on the one canonical address", async () => {
    const rules = await nextConfig.redirects!();
    const hosted = rules.filter((r) => r.has);
    const byHost = Object.fromEntries(hosted.map((r) => [(r.has![0] as { value: string }).value, r]));
    expect(byHost["james.papagnoteam.com"]!.destination).toBe("https://papagnoteam.com/our-story/james-papagno/");
    expect(byHost["miriam.papagnoteam.com"]!.destination).toBe("https://papagnoteam.com/our-story/miriam-papagno/");
    expect(byHost["www.papagnoteam.com"]!.destination).toBe("https://papagnoteam.com/:path*");
    for (const r of hosted) {
      expect(r.permanent).toBe(true);
      expect(r.destination.startsWith("https://papagnoteam.com/")).toBe(true);
      expect((r.has![0] as { value: string }).value).not.toBe("papagnoteam.com"); // no loop
    }
  });
  it("lists only canonical, finished pages in the sitemap", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toContain("https://papagnoteam.com/");
    for (const u of urls) expect(u.startsWith("https://papagnoteam.com/")).toBe(true);
    for (const a of agentList) expect(urls.includes(`${domains.origin}${a.path}`)).toBe(a.publicationState === "approved");
    expect(urls.some((u) => u.includes("/properties/"))).toBe(false);
  });
  it("has not been connected or opened to search", () => {
    expect(domains.connected).toBe(false);
  });
});

describe("DA-01 advisors", () => {
  it("has a page for each advisor and publishes nothing that was not supplied", () => {
    for (const a of agentList) {
      expect(existsSync(path.join(root, "app/(site)/our-story", `${a.key}-papagno`, "page.tsx"))).toBe(true);
      expect(a.appointmentUrl).toBeNull();
      expect(a.publicationState).toBe("inReview");
    }
    expect(agents.miriam.focus.status).toBe("proposed");
    expect(agents.miriam.nmls).toBeNull();
    expect(agents.james.nmls).toBe("461234");
  });
  it("uses the same identifiers for each person on every page", () => {
    const graph = agentStructuredData(agents.james)["@graph"] as Record<string, unknown>[];
    expect(graph.find((n) => n["@type"] === "Person")!["@id"]).toBe(ids.james);
    expect(graph.find((n) => n["@type"] === "ProfilePage")!.mainEntity).toEqual({ "@id": ids.james });
    expect(JSON.stringify(graph)).not.toMatch(/LocalBusiness|RealEstateAgent|aggregateRating|review/i);
    expect(readFileSync(path.join(root, "app/(site)/page.tsx"), "utf8")).toContain("ids.james");
  });
});

describe("DA-01 brokerage and offices", () => {
  it("gives the Miami Beach office no telephone and never reuses the South Miami number", () => {
    const [sm, mb] = site.offices;
    expect(sm.phoneHref).toBe("tel:+13056629975");
    expect(mb.phone).toBeNull();
    expect(site.offices.every((o) => o.affiliationVerified === false)).toBe(true);
  });
  it("has a built contact page and the supplied logo colours only", () => {
    expect("contact" in pendingSections).toBe(false);
    expect(existsSync(path.join(root, "app/(site)/contact/page.tsx"))).toBe(true);
    const css = readFileSync(path.join(root, "app/globals.css"), "utf8");
    expect(css).toMatch(/\.bhs-mark \{[^}]*background: #494949/);
    expect(css).not.toMatch(/\.bhs-mark \{[^}]*currentColor/);
  });
  it("keeps the approved brand statement", () => {
    expect(site.brandStatement).toBe("Experience Changes Your Perspective.");
  });
});
