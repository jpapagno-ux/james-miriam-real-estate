import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compliance, legalPages, site } from "@/lib/site";

const root = path.resolve(__dirname, "..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");

describe("Footer compliance (owner instruction, 30 December 2026)", () => {
  it("carries the licence line and the MLS notice word for word", () => {
    expect(compliance.licence).toBe("James Papagno and Miriam Papagno are licensed real estate associates with Brown Harris Stevens.");
    for (const phrase of [
      "Copyright Southeast Florida Multiple Listing Service © {year}.",
      "Accuracy of listing information is not guaranteed.",
      "solely to identify potential properties for potential purchase",
      "MLS data is deemed reliable but is not guaranteed accurate by MIAMI REALTORS®.",
      "Equal Housing Opportunity.",
    ])
      expect(compliance.mlsNotice).toContain(phrase);
  });
  it("shows the four brokerage affiliations and the Miami MLS mark, each with a file and alt text", () => {
    expect(compliance.affiliations).toHaveLength(4);
    for (const a of [...compliance.affiliations, compliance.mlsLogo]) {
      expect(existsSync(path.join(root, "public", a.src)), a.src).toBe(true);
      expect(a.alt.length).toBeGreaterThan(3);
    }
  });
  it("links the copyright bar to pages that exist", () => {
    for (const l of compliance.bottomLinks) {
      if (l.href === "/sitemap.xml") continue;
      const slug = l.href.replace("/legal/", "").replace(/\/$/, "");
      expect(Object.keys(legalPages), l.href).toContain(slug);
    }
    expect(Object.keys(legalPages)).toEqual(expect.arrayContaining(["dmca", "brokerage-disclosures"]));
  });
  it("carries nothing from the other site's brand, and no Florida Keys board credit", () => {
    const all = JSON.stringify(compliance) + read("components/Footer.tsx");
    expect(all).not.toMatch(/islander/i);
    expect(all).not.toMatch(/Florida Keys/i);
    expect(existsSync(path.join(root, "public/footer/florida-keys-board-of-realtors.png"))).toBe(false);
    expect(readFileSync(path.join(root, "components/Footer.tsx"), "utf8")).not.toContain("showDemo");
  });
  it("uses the bhsusa.com email addresses only", () => {
    expect(site.people.map((p) => p.email)).toEqual(["jpapagno@bhsusa.com", "mgilmore@bhsusa.com"]);
    expect(site.contact.email).toBe("jpapagno@bhsusa.com");
    for (const f of ["lib/site.ts", "components/Footer.tsx", "content/agents.ts", "content/ourStory.ts", "app/(site)/contact/page.tsx"]) expect(read(f), f).not.toMatch(/[a-z]+@papagnoteam\.com/);
  });
});
