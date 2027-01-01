// Writes setup/neon-setup.sql: one statement that builds the whole database in Neon's SQL Editor, or changes nothing.
// It holds the migrations word for word, which include the three local areas and their matching rules. No password.
// Usage: node scripts/build-setup.mjs
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { literal } from "../lib/sql.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

const FILE = "$pt_file$";
const SETUP = "$pt_setup$";
const run = (sql) => ["execute ", FILE, sql, FILE, ";"].join("");

export async function buildSetup() {
  const names = (await readdir(new URL("migrations/", root))).filter((f) => f.endsWith(".sql")).sort();
  const steps = [];
  for (const name of names) {
    const sql = await read(`migrations/${name}`);
    const sha = createHash("sha256").update(sql).digest("hex");
    steps.push(run(sql), `insert into ops.migration (name, sha256) values (${literal(name)}, ${literal(sha)});`);
  }
  const body = steps.join("\n");
  if (body.includes(SETUP) || body.split(FILE).length !== 2 * names.length + 1) throw new Error("a source file contains the setup's own quote marks");
  return [
    "-- Papagno Team: first-time database setup for Neon. Paste the whole file into the SQL Editor and press Run once.",
    "-- It either finishes completely or changes nothing. It contains no password.",
    `do ${SETUP}`,
    "begin",
    "if to_regclass('ops.migration') is not null then",
    "  raise exception 'This database is already set up. Nothing was changed.';",
    "end if;",
    "create schema ops;",
    "create table ops.migration (name text primary key, sha256 text not null, applied_at timestamptz not null default now());",
    body,
    "end",
    `${SETUP};`,
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sql = await buildSetup();
  await mkdir(new URL("setup/", root), { recursive: true });
  await writeFile(new URL("setup/neon-setup.sql", root), sql);
  console.log(`setup/neon-setup.sql written, ${Math.round(sql.length / 1024)} KB`);
}
