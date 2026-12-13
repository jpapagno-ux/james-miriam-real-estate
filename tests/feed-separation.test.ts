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

  it("each feed's routes import only that feed", () => {
    const routes = path.resolve(__dirname, "..", "app", "(site)", "properties");
    for (const f of files(path.join(routes, "south-florida"))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/idx\/florida-keys/);
    }
    for (const f of files(path.join(routes, "florida-keys"))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/idx\/south-florida/);
    }
  });

  it("the shared property components import from no listing source", () => {
    for (const name of ["Property.tsx", "AreaProperties.tsx", "PropertyMap.tsx", "AreaTag.tsx"]) {
      const code = readFileSync(path.resolve(__dirname, "..", "components", name), "utf8");
      expect(code, name).not.toMatch(/idx\/(south-florida|florida-keys)|curated\//);
    }
  });

  it("the barrier-islands routes and curated source touch neither feed", () => {
    const routes = path.resolve(__dirname, "..", "app", "(site)", "properties", "barrier-islands");
    const curated = path.resolve(__dirname, "..", "lib", "curated");
    for (const f of [...files(routes), ...files(curated)]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/idx\/(south-florida|florida-keys)/);
    }
  });

  it("neither feed's routes import the curated source", () => {
    const routes = path.resolve(__dirname, "..", "app", "(site)", "properties");
    for (const feed of ["south-florida", "florida-keys"]) {
      for (const f of files(path.join(routes, feed))) expect(readFileSync(f, "utf8"), f).not.toMatch(/curated\//);
    }
  });
});
