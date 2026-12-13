import { describe, expect, it } from "vitest";
import { areas } from "@/lib/areas";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe("area accents", () => {
  it("pass WCAG AA for normal text on ivory, paper, sand and as a pin with white text", () => {
    for (const a of Object.values(areas)) {
      for (const bg of ["#f4f0e9", "#fbf9f5", "#ded3c3", "#ffffff"]) expect(ratio(a.accent, bg), `${a.name} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("are distinct from each other", () => {
    expect(new Set(Object.values(areas).map((a) => a.accent)).size).toBe(3);
  });
});
