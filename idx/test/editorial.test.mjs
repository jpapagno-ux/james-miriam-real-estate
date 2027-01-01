// IH-D02B: approval record and waterfront facts (migration 0006). Runs against a throwaway Postgres
// named by TEST_DATABASE_URL, like the other test files. Synthetic data only.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import pg from "pg";
import { migrate } from "../lib/migrate.mjs";

const ADMIN = process.env.TEST_DATABASE_URL;
if (!ADMIN) throw new Error("TEST_DATABASE_URL is not set");
if (/neon\.tech/.test(ADMIN) && process.env.ALLOW_REMOTE_TEST !== "1") throw new Error("Refusing to run tests on a hosted database");
const NAME = `ih_test_ed_${process.pid}`;
let admin, db;

const rows = async (sql, args) => (await db.query(sql, args)).rows;
async function as(role, sql) {
  await db.query("begin");
  try { await db.query(`set local role ${role}`); return await db.query(sql); } finally { await db.query("rollback"); }
}
const approve = (extra = {}) => {
  const a = { property: "PT-P-0001", doc: "b3d7a06b-f429-4972-a79b-e5606e170caa", rev: "rev-0000000001", perspective: false, ...extra };
  return db.query(
    `insert into editorial.curation_approval (property_id, sanity_document_id, sanity_revision, facts_verified_by, facts_verified_at,
       rights_verified_by, rights_verified_at, approved_by, james_perspective_approved)
     values ($1, $2, $3, 'Fact checker', now() - interval '1 hour', 'Rights checker', now() - interval '1 hour', 'James Papagno', $4)
     returning approval_id`,
    [a.property, a.doc, a.rev, a.perspective],
  );
};

before(async () => {
  admin = new pg.Client({ connectionString: ADMIN }); await admin.connect();
  await admin.query(`create database ${NAME}`);
  const url = new URL(ADMIN); url.pathname = `/${NAME}`;
  db = new pg.Client({ connectionString: url.href }); await db.connect();
  await migrate(db);
  await db.query(`insert into core.property (property_id, address_key, slug, street_address, postal_code)
                  values ('PT-P-0001', 'synthetic|1 test lane|33042', '1-test-lane', '1 Test Lane', '33042')`);
});
after(async () => { await db?.end(); await admin?.query(`drop database if exists ${NAME} with (force)`); await admin?.end(); });

test("E01 migration 0006 is applied once and recorded", async () => {
  const names = (await rows("select name from ops.migration order by name")).map((r) => r.name);
  assert.ok(names.includes("0006_curation_approval.sql"));
  assert.deepEqual(await migrate(db), []);
});

test("E02 a draft document can never be approved", async () => {
  await assert.rejects(approve({ doc: "drafts.b3d7a06b-f429-4972-a79b-e5606e170caa" }), { code: "23514" });
});

test("E03 one live approval per home; a new revision needs the old one revoked", async () => {
  const { rows: [first] } = await approve();
  await assert.rejects(approve({ rev: "rev-0000000002" }), { code: "23505" });
  await db.query("update editorial.curation_approval set revoked_at = now(), revoked_by = 'James Papagno', revoked_reason = 'Copy changed' where approval_id = $1", [first.approval_id]);
  await approve({ rev: "rev-0000000002" });
  const live = await rows("select sanity_revision from editorial.curation_approval where revoked_at is null");
  assert.deepEqual(live.map((r) => r.sanity_revision), ["rev-0000000002"]);
});

test("E04 approvals are an audit trail: no edits, no deletes, no second revoke", async () => {
  const [{ approval_id }] = await rows("select approval_id from editorial.curation_approval where revoked_at is null");
  await assert.rejects(db.query("update editorial.curation_approval set sanity_revision = 'rev-forged-000' where approval_id = $1", [approval_id]), { code: "23514" });
  await assert.rejects(db.query("delete from editorial.curation_approval where approval_id = $1", [approval_id]), { code: "42501" });
  const [{ approval_id: old }] = await rows("select approval_id from editorial.curation_approval where revoked_at is not null");
  await assert.rejects(db.query("update editorial.curation_approval set revoked_reason = 'again' where approval_id = $1", [old]), { code: "23514" });
});

test("E05 revoking needs a reason and a person", async () => {
  const [{ approval_id }] = await rows("select approval_id from editorial.curation_approval where revoked_at is null");
  await assert.rejects(db.query("update editorial.curation_approval set revoked_at = now() where approval_id = $1", [approval_id]), { code: "23514" });
});

test("E06 the website sees approvals only for homes it may show, and only through its market's view", async () => {
  // The synthetic home has no displayable listing, so neither market view may return it.
  assert.equal((await as("ih_web", "select * from site_keys.editorial_approval")).rowCount, 0);
  assert.equal((await as("ih_web", "select * from site_miami.editorial_approval")).rowCount, 0);
  await assert.rejects(as("ih_web", "select * from editorial.curation_approval"), { code: "42501" });
  await assert.rejects(as("ih_web", "select * from core.property_waterfront_fact"), { code: "42501" });
});

test("E07 the studio may record and revoke approvals but not rewrite or delete them", async () => {
  await assert.rejects(as("ih_studio", "delete from editorial.curation_approval"), { code: "42501" });
  await assert.rejects(as("ih_studio", "update editorial.curation_approval set approved_by = 'someone else'"), { code: "42501" });
  await assert.rejects(as("ih_ingest", "insert into editorial.curation_approval (property_id) values ('PT-P-0001')"), { code: "42501" });
});

test("E08 waterfront facts: typed, sourced, and publishable only once verified", async () => {
  const ins = (sql) => db.query(`insert into core.property_waterfront_fact (property_id, fact_type, value_numeric, value_text, unit, provenance, source_ref, verified_by, verified_at, publishable) values ${sql}`);
  await assert.rejects(ins(`('PT-P-0001','frontage',270,null,null,'mls','MLS sheet',null,null,false)`), { code: "23514" }, "a number needs a unit");
  await assert.rejects(ins(`('PT-P-0001','frontage',270,null,'ft','mls','MLS sheet',null,null,true)`), { code: "23514" }, "unverified facts cannot be published");
  await assert.rejects(ins(`('PT-P-0001','frontage',270,null,'ft','guess','none',null,null,false)`), { code: "23514" }, "provenance must be a known source");
  await ins(`('PT-P-0001','frontage',null,null,null,'mls','MLS sheet: not stated',null,null,false)`); // unknown is recorded as unknown
  await ins(`('PT-P-0001','lift_capacity',14000,null,'lb','site_visit','Visit notes',  'Inspector', now(), true)`);
  const facts = await rows("select fact_type, value_numeric from core.property_waterfront_fact order by fact_type");
  assert.deepEqual(facts.map((f) => [f.fact_type, f.value_numeric]), [["frontage", null], ["lift_capacity", "14000.00"]]);
});
