import { describe, expect, it } from "vitest";
import { sampleListings as sf, sampleAttribution as sfAttr } from "@/lib/idx/south-florida/sample";
import { sampleListings as fk, sampleAttribution as fkAttr } from "@/lib/idx/florida-keys/sample";

// This test file is the one place both feeds are read together, to prove they stay apart.
describe("sample listings", () => {
  it("are flagged as samples and carry sample IDs", () => {
    for (const l of [...sf, ...fk]) {
      expect(l.isSample, l.listingId).toBe(true);
      expect(l.listingId).toMatch(/^SAMPLE-/);
      expect(l.status).toBe("Sample");
    }
  });
  it("carry their own feed identity and attribution", () => {
    for (const l of sf) expect(l.feed).toBe("south-florida");
    for (const l of fk) expect(l.feed).toBe("florida-keys");
    expect(sfAttr.feed).toBe("south-florida");
    expect(fkAttr.feed).toBe("florida-keys");
  });
  it("never share a listing ID across feeds", () => {
    const ids = new Set(sf.map((l) => l.listingId));
    for (const l of fk) expect(ids.has(l.listingId)).toBe(false);
  });
});
