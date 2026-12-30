import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { showDemo } from "@/lib/release";
import { pendingSections, primaryNav, secondaryNav } from "@/lib/site";

const root = path.resolve(__dirname, "..");
const read = (f: string) => readFileSync(path.join(root, f), "utf8");

describe("launch clearance (LC-01)", () => {
  it("keeps demonstration content off by default", () => {
    expect(showDemo).toBe(false);
  });
  it("gates every example and sample listing source behind the demo switch", () => {
    for (const area of ["south-florida", "florida-keys", "barrier-islands"]) {
      expect(read(`app/(site)/properties/${area}/page.tsx`)).toMatch(/listings=\{showDemo \? \[/);
      expect(read(`app/(site)/properties/${area}/[listing]/page.tsx`)).toMatch(/const all = showDemo \? \[/);
    }
  });
  it("lists no holding page in any menu", () => {
    for (const item of [...primaryNav, ...secondaryNav]) expect(item.href.split("/").filter(Boolean).join("/") in pendingSections, item.href).toBe(false);
    expect(primaryNav.map((n) => n.label)).toEqual(["Buy", "Sell", "Next Move", "Properties", "Places", "Our Story"]);
  });
  it("shows private-review wording only behind the demo switch", () => {
    expect(read("components/Slot.tsx")).toContain("quiet || !showDemo");
    expect(read("components/home/index.tsx")).toContain("if (!showDemo) return null;");
    expect(read("app/(site)/contact/page.tsx")).not.toMatch(/Preview note/);
    expect(read("components/agent/AgentProfile.tsx")).not.toMatch(/Preview note/);
  });
});
