// IH-IDX-01E: photo sorting. No database or network: a recording stand-in for each.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAnswer, sortPhotos } from "../lib/photos.mjs";

test("P01 the answer is read safely: unknown labels become Photos, a floor plan is never the cover", () => {
  const a = parseAnswer('Sure! {"photos":[{"i":0,"c":"Aerial"},{"i":1,"c":"Garage"},{"i":2,"c":"Floorplans"}],"cover":2} done', 4);
  assert.deepEqual(a.labels, ["Aerial", "Photos", "Floorplans", "Photos"]);
  assert.equal(a.cover, null);
  assert.equal(parseAnswer('{"photos":[{"i":1,"c":"Pool"}],"cover":1}', 2).cover, 1);
  assert.throws(() => parseAnswer("no json here", 2));
});

function fakeDb(homes) {
  const writes = [];
  return {
    writes,
    async query(sql, args) {
      if (sql.includes("order by l.list_price")) return { rows: homes.map((h) => ({ listing_pk: h.pk })) };
      if (sql.startsWith("select media_pk")) return { rows: homes.find((h) => h.pk === args[0]).media };
      if (sql.includes("count(distinct")) return { rows: [{ n: "0" }] };
      writes.push({ sql, args });
      return { rows: [] };
    },
  };
}
const answer = (content, status = 200) => async () => ({ ok: status === 200, status, json: async () => ({ choices: [{ message: { content } }] }) });

test("P02 labels every photo of each home and sets the chosen cover", async () => {
  const db = fakeDb([{ pk: 7, media: [{ media_pk: 70, url: "https://m/1.jpg" }, { media_pk: 71, url: "https://m/2.jpg" }] }]);
  const r = await sortPhotos(db, { token: "t", fetchImpl: answer('{"photos":[{"i":0,"c":"Kitchen"},{"i":1,"c":"Aerial"}],"cover":1,"quality":4,"issues":["watermark","made-up"]}') });
  assert.deepEqual([r.homes, r.photos, r.covers, r.scored, r.failed, r.passed], [1, 2, 1, 1, 0, true]);
  assert.deepEqual(db.writes[0].args, [[70, 71], ["Kitchen", "Aerial"]]);
  assert.deepEqual(db.writes[1].args, [7, 71]);
  assert.deepEqual(db.writes[2].args, [7, 4, ["watermark"]]);
});

test("P03 a failed answer leaves the home unlabelled for the next run and reports no private detail", async () => {
  const db = fakeDb([{ pk: 8, media: [{ media_pk: 80, url: "https://m/1.jpg" }] }]);
  const r = await sortPhotos(db, { token: "t", fetchImpl: answer("", 429) });
  assert.deepEqual([r.homes, r.failed, r.passed, db.writes.length], [0, 1, false, 0]);
  await assert.rejects(sortPhotos(db, {}), /no AI Gateway credential/);
});

test("P04 Miami land: lots count as Land, docks and slips do not", async () => {
  const { baseType } = await import("../lib/normalize.mjs");
  assert.equal(baseType({ PropertyType: "Land/Boat Docks", PropertySubType: "Residential Land" }), "Land");
  assert.equal(baseType({ PropertyType: "Land/Boat Docks" }), "Land");
  assert.equal(baseType({ PropertyType: "Land/Boat Docks", PropertySubType: "Boat Dock" }), null);
  assert.equal(baseType({ PropertyType: "Residential" }), "Residential");
});
