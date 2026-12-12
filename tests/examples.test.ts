import { describe, expect, it } from "vitest";
import { exampleListings as sf, exampleAttribution as sfAttr } from "@/lib/idx/south-florida/examples";
import { exampleListings as fk, exampleAttribution as fkAttr } from "@/lib/idx/florida-keys/examples";
import { exampleListings as bi, exampleAttribution as biAttr } from "@/lib/curated/barrier-islands/examples";
import { sampleListings as sfSample } from "@/lib/idx/south-florida/sample";
import { sampleListings as fkSample } from "@/lib/idx/florida-keys/sample";
import { listingParam } from "@/lib/idx/shared/types";
import { calculatorBrief } from "@/lib/advisor";

// Read together here only, to prove the three areas stay apart and nothing is passed off as real.
const all = [...sf, ...fk, ...bi];

describe("example listings", () => {
  it("are flagged as unverified examples with example IDs", () => {
    expect(all).toHaveLength(6);
    for (const l of all) {
      expect(l.isExample, l.listingId).toBe(true);
      expect(l.isSample).toBeUndefined();
      expect(l.listingId).toMatch(/^EXAMPLE-(SF|FK|BI)-\d{4}$/);
      expect(l.status).toBe("Example, not verified");
      expect(l.factsAsOf).toBeTruthy();
    }
  });
  it("keep each area's identity", () => {
    for (const l of sf) expect(l.feed).toBe("south-florida");
    for (const l of fk) expect(l.feed).toBe("florida-keys");
    for (const l of bi) expect(l.feed).toBe("barrier-islands");
    expect([sfAttr.feed, fkAttr.feed, biAttr.feed]).toEqual(["south-florida", "florida-keys", "barrier-islands"]);
  });
  it("label every image as AI-generated and not the property", () => {
    for (const l of all) {
      expect(l.imageNote).toMatch(/AI-generated/);
      for (const i of l.images) {
        expect(i.alt).toMatch(/AI-generated/);
        expect(i.url).toMatch(/\/ai-sample-hero$/);
      }
    }
  });
  it("say plainly that the description is not the listing broker's", () => {
    for (const l of all) expect(l.description).toMatch(/not reproduced|left blank/);
  });
  it("mark every map pin as approximate", () => {
    for (const l of all) {
      expect(typeof l.lat).toBe("number");
      expect(typeof l.lng).toBe("number");
      expect(l.approximateLocation).toBe(true);
    }
  });
  it("have unique URLs and IDs across every area, samples included", () => {
    const everything = [...all, ...sfSample, ...fkSample];
    expect(new Set(everything.map((l) => l.listingId)).size).toBe(everything.length);
    expect(new Set(everything.map(listingParam)).size).toBe(everything.length);
  });
});

describe("advisor calculator brief", () => {
  it("is only produced when a price is known, and labels its inputs as examples", () => {
    for (const l of all) {
      const brief = calculatorBrief(l);
      if (l.price == null) expect(brief).toBeUndefined();
      else {
        expect(brief).toMatch(/example figure, not a quote/);
        expect(brief).toContain(l.price.toLocaleString("en-US"));
        expect(brief!.length).toBeLessThanOrEqual(1500);
      }
    }
  });
  it("uses the island calculator outside South Florida", () => {
    expect(calculatorBrief(sf[0]!)).toMatch(/tools\/home-ownership-cost/);
    expect(calculatorBrief(fk[1]!)).toMatch(/tools\/island-ownership-cost/);
  });
});
