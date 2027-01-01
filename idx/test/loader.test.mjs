// The hosted setup file, the limited logins, and the Miami jobs against an invented Bridge. No network, no real listing.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import pg from "pg";
import { BridgeError, createBridge, parseMetadata } from "../lib/bridge.mjs";
import { runJob } from "../lib/job.mjs";
import { migrate } from "../lib/migrate.mjs";
import { WANTED, checkFields, countMiami, syncMiami } from "../lib/miami.mjs";
import { placeFinder } from "../lib/place.mjs";
import { buildSetup } from "../scripts/build-setup.mjs";
import { SECRET, makeListing, openHouse } from "./synthetic.mjs";

const ADMIN = process.env.TEST_DATABASE_URL;
if (!ADMIN) throw new Error("TEST_DATABASE_URL is not set");
if (/neon\.tech/.test(ADMIN)) throw new Error("Refusing to run tests on a hosted database");
const NAME = `pt_loader_${process.pid}`;
const OWNER = `pt_owner_${process.pid}`;
const LOGINS = ["papagno_ingest", "papagno_web", "papagno_studio", "papagno_agent"];
const HOST = "ep-test-name-123456.us-east-1.aws.neon.tech";
let admin, db, settings;

const rows = async (sql, args) => (await db.query(sql, args)).rows;
const one = async (sql, args) => Object.values((await rows(sql, args))[0])[0];
const url = (user, password) => { const u = new URL(ADMIN); u.pathname = `/${NAME}`; u.username = user; u.password = password; return u.href; };
/** The setting James pastes into Vercel, pointed at the local test server. */
async function login(setting) {
  const u = new URL(settings.get(setting));
  const client = new pg.Client({ connectionString: url(u.username, u.password) });
  await client.connect();
  return client;
}

// ---- an invented Bridge ---------------------------------------------------
const TOKEN = "invented-token";
const DATASET = "invented-dataset";
const PRIVATE = ["PrivateRemarks", "OwnerName", "LockBoxSerialNumber"];
const metadataXml = ({ drop = [], openHouses = true } = {}) => {
  const props = [...WANTED, ...PRIVATE, "Media", "OnMarketDate"].filter((f) => !drop.includes(f)).map((f) => `<Property Name="${f}" Type="Edm.String"/>`).join("");
  const oh = ["ListingKey", "OpenHouseKey", "OpenHouseStartTime", "OpenHouseEndTime", "OpenHouseStatus", "OpenHouseType"].map((f) => `<Property Name="${f}" Type="Edm.String"/>`).join("");
  return `<Schema><EntityType Name="Property">${props}</EntityType>${openHouses ? `<EntityType Name="OpenHouse">${oh}</EntityType>` : ""}
    <EntityContainer><EntitySet Name="Property" EntityType="x.Property"/>${openHouses ? '<EntitySet Name="OpenHouse" EntityType="x.OpenHouse"/>' : ""}</EntityContainer></Schema>`;
};
/** Understands only the questions the loader asks: "A eq 'x'" joined by or, "and", and "ListPrice ge n". */
const passes = (filter, r) => filter.split(" and ").every((part) => {
  const ge = /ListPrice ge (\d+)/.exec(part);
  if (ge) return r.ListPrice >= Number(ge[1]);
  return [...part.matchAll(/(\w+) eq '((?:[^']|'')*)'/g)].some(([, f, v]) => String(r[f]) === v.replaceAll("''", "'"));
});
function fakeBridge({ listings, openHouses = [], meta = {}, fail = () => null, nextLinks = false }) {
  const requests = [];
  const fetchImpl = async (address, init) => {
    const u = new URL(address);
    requests.push({ u, init });
    const status = fail(u, requests.length);
    if (status) return { ok: false, status, text: async () => SECRET, json: async () => ({ secret: SECRET }) };
    const resource = u.pathname.split("/").pop();
    if (resource === "$metadata") return { ok: true, status: 200, text: async () => metadataXml(meta) };
    const select = u.searchParams.get("$select").split(",");
    const all = (resource === "OpenHouse" ? openHouses : listings).filter((r) => passes(u.searchParams.get("$filter"), r));
    const skip = Number(u.searchParams.get("$skip") ?? 0);
    const page = all.slice(skip, skip + 200).map((r) => Object.fromEntries(select.map((f) => [f, r[f]])));
    const body = { value: page };
    if (nextLinks && skip + 200 < all.length) { const n = new URL(u); n.searchParams.set("$skip", String(skip + 200)); body["@odata.nextLink"] = n.href; }
    return { ok: true, status: 200, json: async () => body };
  };
  return { requests, make: () => createBridge({ token: TOKEN, dataset: DATASET, fetchImpl, wait: async () => {} }) };
}
const WHERE = [["Miami", "33176", "zip-33176"], ["Miami", "33176", "zip-33176"], ["Pinecrest", "33156", "pinecrest"], ["Palmetto Bay", "33157", "palmetto-bay"]];
/** Home i: half are in 33176, a quarter each in Pinecrest and Palmetto Bay. A higher number came on the market later. */
const home = (i, over = {}) => {
  const [City, PostalCode] = WHERE[i % WHERE.length];
  return makeListing("SYN_MIAMI", i, { City, PostalCode, SubdivisionName: "Sample", StreetName: "Samplewood", StreetSuffix: "Lane", WaterfrontYN: i % 2 === 0, PropertyType: "Residential", PropertySubType: i % 3 ? "Single Family Residence" : "Condominium",
    FeedTypes: ["IDX"], ListPrice: 400_000 + i * 10_000, OnMarketDate: new Date(Date.UTC(2026, 0, 1) + i * 3600e3).toISOString(), StandardStatus: i % 20 === 0 ? "Coming Soon" : "Active", OpenHouse: undefined, ...over });
};
const homes = (n, over) => Array.from({ length: n }, (_, i) => home(i, over));

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN }); await admin.connect();
  for (const l of LOGINS) if ((await admin.query("select 1 from pg_roles where rolname = $1", [l])).rowCount) throw new Error(`login ${l} already exists on the test server`);
  // The same standing as Neon's own database owner: may create roles, is not a superuser. Dropped again below.
  await admin.query("drop role if exists ih_web, ih_ingest, ih_studio, ih_agent");
  await admin.query(`create role ${OWNER} login password 'local' createrole nosuperuser`);
  await admin.query(`create database ${NAME} owner ${OWNER}`);
  db = new pg.Client({ connectionString: url(OWNER, "local") }); await db.connect();
});
after(async () => {
  await db?.end();
  await admin?.query(`drop database if exists ${NAME} with (force)`);
  for (const r of [...LOGINS, "ih_web", "ih_ingest", "ih_studio", "ih_agent", OWNER]) await admin?.query(`drop role if exists ${r}`);
  await admin?.end();
});

test("32 the setup file is current, holds no password, and builds the database in one step as a normal owner", async () => {
  const sql = await buildSetup();
  assert.equal(await readFile(new URL("../setup/neon-setup.sql", import.meta.url), "utf8"), sql, "run npm run setup:sql");
  assert.ok(!/postgres(ql)?:\/\/[^%]/.test(sql));
  await db.query(sql);
  await assert.rejects(db.query(sql), /already set up/);
  assert.deepEqual(await migrate(db), [], "the migration tool must agree that nothing is left to apply");
});

test("34 one line creates the four logins, and a second run replaces every password", async () => {
  await assert.rejects(db.query("select * from ops.create_logins('postgresql://u:p@ep-x.neon.tech/db')"), /only the host/);
  await assert.rejects(db.query("select * from ops.create_logins('example.com')"), /only the host/);
  const make = async (host) => new Map((await rows("select * from ops.create_logins($1)", [host])).map((r) => [r.setting_name, r.setting_value]));
  const first = await make(HOST);
  settings = await make(HOST.replace("ep-test-name-123456", "ep-test-name-123456-pooler"));
  assert.deepEqual([...settings.keys()], ["DATABASE_URL_INGEST", "DATABASE_URL_WEB", "DATABASE_URL_STUDIO", "DATABASE_URL_AGENT"]);
  assert.equal(new URL(settings.get("DATABASE_URL_INGEST")).hostname, HOST);
  assert.equal(new URL(settings.get("DATABASE_URL_WEB")).hostname, "ep-test-name-123456-pooler.us-east-1.aws.neon.tech");
  const secrets = [...first.values(), ...settings.values()].map((v) => new URL(v).password);
  assert.equal(new Set(secrets).size, 8);
  assert.ok(secrets.every((s) => /^[0-9a-f]{64}$/.test(s)));
  const flags = (await admin.query("select rolsuper, rolcreaterole, rolcreatedb, rolbypassrls from pg_roles where rolname = any($1)", [LOGINS])).rows;
  assert.ok(flags.length === 4 && flags.every((f) => !Object.values(f).some(Boolean)));
});

test("35 each login reaches its own part of the database and nothing else", async () => {
  const can = async (setting, sql) => { const c = await login(setting); try { await c.query(sql); return true; } catch (e) { return e.code; } finally { await c.end(); } };
  assert.equal(await can("DATABASE_URL_WEB", "select * from site_miami.listing"), true);
  assert.equal(await can("DATABASE_URL_WEB", "select * from site_keys.listing"), true);
  assert.equal(await can("DATABASE_URL_WEB", "select * from public_api.listing"), "42501");
  assert.equal(await can("DATABASE_URL_WEB", "select * from core.listing"), "42501");
  assert.equal(await can("DATABASE_URL_AGENT", "select * from agent_api.listing_facts"), true);
  assert.equal(await can("DATABASE_URL_AGENT", "select * from site_miami.listing"), "42501");
  assert.equal(await can("DATABASE_URL_STUDIO", "select * from core.listing"), true);
  assert.equal(await can("DATABASE_URL_STUDIO", "update core.source_system set ingest_enabled = true"), "42501");
  assert.equal(await can("DATABASE_URL_INGEST", "select ops.start_miami_load('x', 'y')"), "42501");
  assert.equal(await can("DATABASE_URL_INGEST", "update core.source_system set ingest_enabled = true"), "42501");
  assert.equal(await can("DATABASE_URL_INGEST", "update core.load_rule set min_price = 1"), "42501");
  assert.equal(await can("DATABASE_URL_INGEST", "create table public.x (i int)"), "42501");
});

test("36 each of the three areas is recognised, the zip code first, and nearby places are not", async () => {
  const find = placeFinder(await rows("select * from core.place_match_rule"));
  const slug = new Map((await rows("select place_id, slug from core.place")).map((r) => [r.place_id, r.slug]));
  const at = (city, postal_code) => slug.get(find({ city, postal_code, subdivision: "Sample", street: "Samplewood Lane" })) ?? null;
  for (const [city, zip, want] of WHERE) assert.equal(at(city, zip), want);
  for (const zip of ["33173", "33183", "33186"]) assert.equal(at("Miami", zip), "kendall");
  assert.equal(at("Miami", "33193"), null, "West Kendall is not in the rule");
  assert.equal(at("Pinecrest", "33176"), "zip-33176", "a 33176 address counts as 33176 whatever city the feed gives");
  assert.equal(at("Village of Palmetto Bay", "33158"), "palmetto-bay");
  assert.equal(at("VILLAGE OF PINECREST", "33156"), "pinecrest");
  assert.equal(at("Miami", "33143"), null);
  assert.equal(at("Coral Gables", "33156"), null);
  assert.equal(at("Cutler Bay", "33157"), null);
});

test("37 while Miami is off the sync job never contacts Bridge", async () => {
  const c = await login("DATABASE_URL_INGEST");
  const r = await syncMiami(c, () => assert.fail("Bridge was contacted"));
  await c.end();
  assert.match(r.skipped, /switched off/);
});

test("38 the count job returns counts, shows what the limit would keep, and stores no listing", async () => {
  const listings = [...homes(400), home(402, { FeedTypes: ["VOW"] }), home(403, { PropertyType: "Commercial Sale" }), home(404, { City: "Miami", PostalCode: "33143" }), home(405, { StandardStatus: "Closed" }), home(408, { PropertyType: "Business Opportunity" })]
    .map((h, n) => (n < 400 ? h : { ...h, ListingKey: `SYN_MIAMI-x${n}` }));
  assert.equal(await one("select max_listings from core.load_rule where source_code = 'MIAMI'"), 750, "the first limit");
  await db.query("select ops.set_miami_limit(250)");
  const bridge = fakeBridge({ listings });
  const c = await login("DATABASE_URL_INGEST");
  const lines = [];
  const r = await runJob("miami-count", (d) => countMiami(d, bridge.make()), { open: async () => c, log: (l) => lines.push(l) });
  assert.equal(r.passed, true);
  assert.deepEqual([r.matching, r.wouldLoad, r.limit], [400, 250, 250]);
  assert.deepEqual(r.matchingByArea, { "zip-33176": 200, kendall: 0, pinecrest: 100, "palmetto-bay": 100 });
  assert.deepEqual(r.wouldLoadByArea, { "zip-33176": 200, kendall: 0, pinecrest: 25, "palmetto-bay": 25 });
  assert.deepEqual(r.matchingByType, { Residential: 400 });
  assert.deepEqual([r.checks["everything that matches fits the limit"], r.checks["the priority postal codes fit the limit"]], [false, true]);
  assert.equal(r.fields.newestBy, "OnMarketDate");
  assert.equal(await one("select count(*)::int from core.listing where source_code = 'MIAMI'"), 0);
  assert.equal(await one("select count(*)::int from core.feed_report where kind = 'count' and passed"), 1);
  const said = lines.join("\n") + JSON.stringify(await rows("select report from core.feed_report"));
  for (const word of [SECRET, TOKEN, DATASET, "Samplewood", "SYN_MIAMI", "Example Realty", "Test Agent", "555-0100"]) assert.ok(!said.includes(word), word);
  assert.ok(bridge.requests.every(({ init }) => init.method === "GET"));
  assert.ok(bridge.requests.every(({ u }) => !PRIVATE.some((f) => u.href.includes(f))), "private fields are never requested");
});

test("39 one line records the licence, approves the rule and switches loading on, with display still off", async () => {
  await assert.rejects(db.query("select ops.start_miami_load('', 'Miriam Papagno')"), /licence agreement/);
  await assert.rejects(db.query("select ops.start_miami_load('Test agreement', null)"), /licence agreement/);
  assert.match(await one("select ops.start_miami_load('Test agreement, 1 Jan 2027', 'Miriam Papagno')"), /ON.*33176.*250.*Display is OFF/);
  assert.deepEqual(await rows("select min_price, approved_by from core.load_rule where source_code = 'MIAMI'"), [{ min_price: null, approved_by: "Miriam Papagno" }]);
  assert.equal(await one("select agreement_ref from core.source_system where source_code = 'MIAMI'"), "Test agreement, 1 Jan 2027");
});

const sync = async (bridge) => {
  const c = await login("DATABASE_URL_INGEST");
  const lines = [];
  try { return { result: await runJob("miami-sync", (d) => syncMiami(d, bridge.make), { open: async () => c, log: (l) => lines.push(l) }), lines }; } catch { return { result: null, lines }; }
};
const live = () => one("select count(*)::int from core.listing where source_code = 'MIAMI' and removed_at is null");

test("40 the first load stores only homes inside the rule, on the loader's own login, and shows none", async () => {
  const start = new Date(Date.now() + 86400e3).toISOString(), end = new Date(Date.now() + 90000e3).toISOString();
  const outside = [home(403, { PropertyType: "Commercial Sale" }), home(404, { City: "Miami", PostalCode: "33143" }), home(408, { PropertyType: "Business Opportunity" })].map((h, n) => ({ ...h, ListingKey: `SYN_MIAMI-x${n}` }));
  const bridge = fakeBridge({ listings: [...homes(200), ...outside], openHouses: [{ ListingKey: "SYN_MIAMI-100", ...openHouse("A", start, end) }] });
  const { result, lines } = await sync(bridge);
  assert.equal(result.passed, true, lines.join("\n"));
  assert.ok(Object.values(result.checks).every(Boolean), JSON.stringify(result.checks));
  assert.deepEqual([result.matched, result.sent, result.stored, result.refused], [200, 200, 200, 0]);
  assert.deepEqual(result.byArea, { "palmetto-bay": 50, pinecrest: 50, "zip-33176": 100 });
  assert.equal(await live(), 200);
  assert.equal(await one("select count(*)::int from core.listing_media"), 600);
  assert.equal(await one("select count(*)::int from core.open_house"), 1);
  assert.ok((await one("select count(*)::int from core.listing where waterfront is not true")) > 0, "homes away from the water are loaded too");
  for (const v of ["site_miami.listing", "public_api.listing", "agent_api.listing_facts"]) assert.equal(await one(`select count(*)::int from ${v}`), 0, v);
  for (const t of ["core.listing", "core.property"]) assert.equal(await one(`select count(*)::int from ${t} x where x::text like '%${SECRET}%'`), 0, `${t} holds a private field`);
  for (const word of [SECRET, TOKEN, DATASET, "Samplewood", "SYN_MIAMI", "Example Realty"]) assert.ok(!lines.join("\n").includes(word), word);
  assert.ok(bridge.requests.every(({ u }) => !PRIVATE.some((f) => u.href.includes(f))));
});

test("41 a repeat run changes nothing", async () => {
  const { result } = await sync(fakeBridge({ listings: homes(200) }));
  assert.deepEqual([result.passed, result.removed, result.stored], [true, 0, 200]);
  assert.equal(await one("select count(*)::int from core.listing_event where event_type <> 'listed'"), 0);
});

test("42 over the limit, every 33176 home is kept, then the newest elsewhere, and the cap holds", async () => {
  const { result } = await sync(fakeBridge({ listings: homes(400), nextLinks: true }));
  assert.deepEqual([result.matched, result.stored], [400, 250]);
  assert.deepEqual(result.byArea, { "palmetto-bay": 25, pinecrest: 25, "zip-33176": 200 });
  const kept = (await rows("select listing_key from core.listing where source_code = 'MIAMI' and removed_at is null")).map((r) => Number(r.listing_key.split("-")[1]));
  assert.equal(Math.min(...kept.filter((i) => i % 4 > 1)), 302, "outside 33176 the 50 newest are the ones kept");
  await assert.rejects(db.query("update core.load_rule set max_listings = 5001"), { code: "23514" });
});

test("43 a new limit may replace the batch; the same rule with a nearly empty feed is refused", async () => {
  assert.match(await one("select ops.set_miami_limit(50)"), /50/);
  assert.equal((await sync(fakeBridge({ listings: homes(400) }))).result.stored, 50);
  assert.equal(await one("select count(*)::int from core.listing l join core.property p using (property_id) where l.removed_at is null and p.postal_code <> '33176'"), 0);
  const { result, lines } = await sync(fakeBridge({ listings: homes(400).slice(395) }));
  assert.equal(result, null);
  assert.match(lines[0], /STOPPED .*stopped for review/);
  assert.equal(await live(), 50);
});

test("44 any Bridge failure leaves the stored homes alone and says nothing private", async () => {
  const listings = homes(400);
  const cases = [
    [{ fail: () => 401 }, /Bridge answered 401/],
    [{ fail: (u) => (u.pathname.endsWith("/OpenHouse") ? 500 : null) }, /Bridge answered 500/],
    [{ meta: { drop: ["WaterfrontYN"] } }, /required fields missing from the feed: WaterfrontYN/],
    [{ listings: [] }, /no home matched/],
  ];
  for (const [over, message] of cases) {
    const { result, lines } = await sync(fakeBridge({ listings, ...over }));
    assert.equal(result, null);
    assert.match(lines.join(), message);
    assert.ok(![SECRET, TOKEN, DATASET].some((w) => lines.join().includes(w)));
  }
  assert.equal(await live(), 50);
});

test("45 a busy moment is retried, and the token never follows a link away from Bridge", async () => {
  const bridge = fakeBridge({ listings: homes(400), fail: (u, n) => (n === 1 ? 429 : null) });
  assert.equal((await sync(bridge)).result.passed, true);
  const evil = createBridge({ token: TOKEN, dataset: DATASET, fetchImpl: async () => ({ ok: true, json: async () => ({ value: [], "@odata.nextLink": "https://example.com/x" }) }) });
  await assert.rejects(evil.all("Property", { filter: "x", select: ["ListingKey"] }), BridgeError);
});

test("46 a run cut off by the platform does not block the next one", async () => {
  await db.query("insert into core.sync_run (source_code, mode, started_at) values ('MIAMI', 'full', now() - interval '1 hour')");
  assert.equal((await sync(fakeBridge({ listings: homes(400) }))).result.passed, true);
  assert.equal(await one("select count(*)::int from core.sync_run where status = 'running'"), 0);
});

test("47 a database error is logged by its code only", async () => {
  const lines = [];
  const open = async () => { throw Object.assign(new Error(`password for ${HOST}`), { code: "28P01" }); };
  await assert.rejects(runJob("miami-sync", () => {}, { open, log: (l) => lines.push(l) }), /^Error: miami-sync stopped$/);
  assert.deepEqual(lines, ["miami-sync: STOPPED (technical error 28P01)"]);
});

test("48 field check copes with a linked Media resource and missing open houses", () => {
  const xml = metadataXml({ openHouses: false }).replace('<Property Name="Media" Type="Edm.String"/>', '<NavigationProperty Name="Media" Type="x"/>');
  const f = checkFields(parseMetadata(xml));
  assert.deepEqual([f.expand, f.openHouses, f.missingRequired], [["Media"], null, []]);
  assert.ok(!f.select.some((x) => PRIVATE.includes(x)));
});

test("49 when display is later approved: homes show in the site search, Coming Soon included, and closed homes and the assistant stay shut", async () => {
  await db.query("begin");
  await db.query("select ops.enable_miami_display('Test disclaimer', null, 'Miriam Papagno')");
  assert.equal(await one("select count(*)::int from site_miami.listing"), 50);
  assert.equal(await one("select count(*)::int from site_keys.listing"), 0);
  assert.ok((await one("select count(*)::int from site_miami.listing where standard_status = 'Coming Soon'")) > 0);
  assert.equal(await one("select count(*)::int from agent_api.listing_facts"), 0, "no permission for the assistant to read listing facts is on file");
  const closed = await one("select listing_pk from site_miami.listing order by 1 desc limit 1");
  await db.query("update core.listing set standard_status = 'Closed' where listing_pk = $1", [closed]);
  assert.equal(await one("select count(*)::int from site_miami.listing where listing_pk = $1", [closed]), 0);
  await db.query("rollback");
  assert.equal(await one("select count(*)::int from site_miami.listing"), 0);
});

test("52 rentals, 2-4 family and land load too; a home for sale and for rent shows once under each", async () => {
  const typed = [
    home(1000, { PropertyType: "Residential Lease", ListPrice: 4500 }), home(1004, { PropertyType: "Residential Income" }),
    home(1008, { PropertyType: "Land/Boat Docks", PropertySubType: "Residential Lot" }), home(1012, { StreetNumber: "1100" }), home(1016, { PropertyType: "Land/Boat Docks", PropertySubType: "Boat Slip" }),
  ];
  const { result, lines } = await sync(fakeBridge({ listings: [...homes(400), ...typed] }));
  assert.equal(result.passed, true, lines.join("\n"));
  const got = await rows(`select l.listing_key, l.listing_type, l.list_price::int as price, p.property_type, l.property_id from core.listing l join core.property p using (property_id)
    where l.removed_at is null and l.listing_key = any($1) order by 1`, [typed.map((t) => t.ListingKey)]);
  assert.deepEqual(got.map((g) => [g.listing_key, g.listing_type, g.property_type]), [
    ["SYN_MIAMI-1000", "For Rent", "Residence"], ["SYN_MIAMI-1004", "For Sale", "Multi-Family"], ["SYN_MIAMI-1008", "For Sale", "Vacant Lot"], ["SYN_MIAMI-1012", "For Sale", "Residence"],
  ], "a boat slip sold on its own is left out");
  assert.equal(got[0].property_id, got[3].property_id, "the rental and the sale are the same home");
  await db.query("begin");
  await db.query("select ops.enable_miami_display('Test disclaimer', null, 'Miriam Papagno')");
  assert.deepEqual(await rows("select listing_type, list_price::int as price from site_miami.listing where property_id = $1 order by 1", [got[0].property_id]),
    [{ listing_type: "For Rent", price: 4500 }, { listing_type: "For Sale", price: got[3].price }]);
  await db.query("rollback");
});

test("50 the setup check passes, and one line switches loading off again", async () => {
  const check = await rows("select * from ops.check_setup()");
  assert.ok(check.every((r) => ["PASS", "ON", "OFF", "INFO"].includes(r.result)), JSON.stringify(check));
  assert.equal(check.find((r) => r.item === "Migrations").result, "PASS");
  assert.match(await one("select ops.stop_miami_load()"), /OFF/);
  assert.equal((await rows("select result from ops.check_setup() where item = 'Loading'"))[0].result, "OFF");
});

test("51 both schedules are private functions, and the sync runs at least every 12 hours", async () => {
  const v = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  for (const s of Object.values(v.schedules)) assert.deepEqual(v.functions[`${s.function}.mjs`].experimentalTriggers, [{ type: "schedule/v1beta" }]);
  assert.match(v.schedules["miami-sync"].schedule, /^\d+ \*\/3 \* \* \*$/);
  for (const f of ["miami-count", "miami-sync"]) assert.equal(typeof (await import(`../api/${f}.mjs`)).POST, "function");
});
