import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { inTransaction } from "./client.mjs";

const DIR = new URL("../migrations/", import.meta.url);

/** Applies new migrations in order. Refuses to run if an applied file was edited afterwards. */
export async function migrate(db) {
  await db.query("create schema if not exists ops");
  await db.query("create table if not exists ops.migration (name text primary key, sha256 text not null, applied_at timestamptz not null default now())");
  await db.query("select pg_advisory_lock(746238)");
  try {
    const done = new Map((await db.query("select name, sha256 from ops.migration")).rows.map((r) => [r.name, r.sha256]));
    const applied = [];
    for (const name of (await readdir(DIR)).filter((f) => f.endsWith(".sql")).sort()) {
      const sql = await readFile(new URL(name, DIR), "utf8");
      const sha = createHash("sha256").update(sql).digest("hex");
      if (done.has(name)) {
        if (done.get(name) !== sha) throw new Error(`${name} was changed after it was applied; add a new migration instead`);
        continue;
      }
      await inTransaction(db, async () => {
        await db.query(sql);
        await db.query("insert into ops.migration (name, sha256) values ($1, $2)", [name, sha]);
      });
      applied.push(name);
    }
    return applied;
  } finally {
    await db.query("select pg_advisory_unlock(746238)");
  }
}
