import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..", "lib", "idx");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe("IDX feed separation", () => {
  it("south-florida never references florida-keys", () => {
    for (const f of files(path.join(root, "south-florida"))) {
      const code = readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/florida-keys["'/]/);
    }
  });

  it("florida-keys never references south-florida", () => {
    for (const f of files(path.join(root, "florida-keys"))) {
      const code = readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/south-florida["'/]/);
    }
  });

  it("the shared layer imports from neither feed", () => {
    for (const f of files(path.join(root, "shared"))) {
      const code = readFileSync(f, "utf8");
      expect(code, f).not.toMatch(/from\s+["'][^"']*(south-florida|florida-keys)/);
    }
  });
});
