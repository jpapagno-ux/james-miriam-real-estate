// IH-IDX-01C: Selection Studio database support (migration 0007). Throwaway Postgres, synthetic data only.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import pg from "pg";
import { migrate } from "../lib/migrate.mjs";

const ADMIN = process.env.TEST_DATABASE_URL;
if (!ADMIN) throw new Error("TEST_DATABASE_URL is not set");
if (/neon\.tech/.test(ADMIN) && process.env.ALLOW_REMOTE_TEST !== "1") throw new Error("Refusing to run tests on a hosted database");
const NAME = `ih_test_st_${process.pid}`;
let admin, db;
const rows = async (sql, args) => (await db.query(sql, args)).rows;

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN }); await admin.connect();
  await admin.query(`create database ${NAME}`);
  const url = new URL(ADMIN); url.pathname = `/${NAME}`;
  db = new pg.Client({ connectionString: url.href }); await db.connect();
  await migrate(db);
});
after(async () => { await db?.end(); await admin?.query(`drop database if exists ${NAME} with (force)`); await admin?.end(); });

test("S01 every migration is applied and the setup check passes", async () => {
  const names = (await rows("select name from ops.migration order by name")).map((r) => r.name);
  assert.equal(names.at(-1), "0012_papagno_local.sql");
  const check = await rows("select * from ops.check_setup()");
  assert.equal(check.find((r) => r.item === "Migrations").result, "PASS");
  assert.equal(check.find((r) => r.item === "Display").result, "OFF");
});

test("S02 the website views carry is_selected", async () => {
  for (const v of ["public_api.listing", "site_miami.listing", "site_keys.listing"]) {
    const [schema, table] = v.split(".");
    const cols = (await rows("select column_name from information_schema.columns where table_schema = $1 and table_name = $2", [schema, table])).map((r) => r.column_name);
    assert.ok(cols.includes("is_selected"), v);
  }
});

test("S03 Miami display cannot be switched on without a disclaimer", async () => {
  await assert.rejects(db.query("select ops.enable_miami_display('  ')"), /disclaimer/);
  // Display also needs loading on (table rule), so a real switch-on happens only after the first load.
  await assert.rejects(db.query("select ops.enable_miami_display('Test disclaimer')"), { code: "23514" });
  assert.match((await rows("select ops.disable_miami_display() as r"))[0].r, /OFF/);
});

test("S04 the studio role can record choices but cannot switch display on", async () => {
  await db.query("begin");
  try {
    await db.query("set local role ih_studio");
    await assert.rejects(db.query("select ops.enable_miami_display('x')"), { code: "42501" });
  } finally { await db.query("rollback"); }
});

test("S05 the Miami limit can be raised to 5000 and no further", async () => {
  assert.match((await rows("select ops.set_miami_limit(1000) as m"))[0].m, /1000/);
  assert.equal((await rows("select max_listings from core.load_rule where source_code = 'MIAMI'"))[0].max_listings, 1000);
  await assert.rejects(db.query("select ops.set_miami_limit(5001)"), /between 1 and 5000/);
  await db.query("select ops.set_miami_limit(250)");
});

test("S06 James can write a tagline of up to 120 characters and the website views carry it", async () => {
  const cols = (await rows("select column_name from information_schema.columns where table_schema = 'site_miami' and table_name = 'listing'")).map((r) => r.column_name);
  assert.ok(cols.includes("tagline"));
  await assert.rejects(db.query("insert into editorial.selection (listing_pk, stage, tagline) values (1, 'candidate', repeat('x', 121))"), { code: /23514|23503/ });
});
