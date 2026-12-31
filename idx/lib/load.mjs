import { addressKey, slugify } from "./keys.mjs";
import { Rejected, normalizeReso } from "./normalize.mjs";
import { placeFinder } from "./place.mjs";

async function insertRow(db, table, row, conflict, returning) {
  const cols = Object.keys(row);
  const sql = `insert into ${table} (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) ${conflict ?? ""} ${returning ? `returning ${returning}` : ""}`;
  return (await db.query(sql, Object.values(row))).rows[0];
}
const setAll = (row, skip = []) => Object.keys(row).filter((c) => !skip.includes(c)).map((c) => `${c} = excluded.${c}`).join(", ");

/** A reason that is safe to log: database errors can quote a listing's values, so only their code is kept. */
const safeReason = (err) => (err instanceof Rejected ? err.message : `database refused the record (${err.constraint ?? err.code ?? "unknown"})`);

async function findOrCreateProperty(db, prop, placeId) {
  const key = addressKey({ street: prop.street_address, unit: prop.unit, postalCode: prop.postal_code, city: prop.city });
  const found = (await db.query("select property_id, place_id from core.property where address_key = $1", [key])).rows[0];
  if (found) {
    // Fill gaps only. A slug or island someone has already settled is never overwritten by a feed.
    await db.query(
      `update core.property set place_id = coalesce(place_id, $2), parcel_number = coalesce(parcel_number, $3),
         latitude = coalesce(latitude, $4), longitude = coalesce(longitude, $5), property_type = $6
       where property_id = $1 and (place_id is null and $2::bigint is not null or parcel_number is null and $3::text is not null
         or latitude is null and $4::numeric is not null or property_type <> $6)`,
      [found.property_id, placeId, prop.parcel_number, prop.latitude, prop.longitude, prop.property_type],
    );
    return found.property_id;
  }
  const base = slugify([prop.street_address, prop.unit].filter(Boolean).join(" "));
  const taken = (await db.query("select 1 from core.property where place_id is not distinct from $1 and slug = $2", [placeId, base])).rowCount;
  const slug = taken ? slugify(`${base} ${prop.postal_code ?? prop.city ?? "2"}`) : base;
  return (await insertRow(db, "core.property", { ...prop, place_id: placeId, address_key: key, slug }, "", "property_id")).property_id;
}

async function writeRecord(db, source, rec, placeId, seenAt) {
  const old = (await db.query("select listing_pk, content_hash, source_modified_at, removed_at from core.listing where source_code = $1 and listing_key = $2", [source, rec.listing.listing_key])).rows[0];
  if (old && (old.content_hash === rec.listing.content_hash || old.source_modified_at > new Date(rec.listing.source_modified_at))) {
    await db.query("update core.listing set last_seen_at = $2, removed_at = null where listing_pk = $1", [old.listing_pk, seenAt]);
    return false;
  }
  const property_id = await findOrCreateProperty(db, rec.property, placeId);
  const row = { source_code: source, property_id, ...rec.listing, last_seen_at: seenAt, removed_at: null };
  const { listing_pk } = await insertRow(db, "core.listing", row, `on conflict (source_code, listing_key) do update set ${setAll(row, ["source_code", "listing_key"])}`, "listing_pk");

  for (const m of rec.media) {
    const media = { listing_pk, ...m, rights: "IDX / MLS", rights_cleared: true };
    await insertRow(db, "core.listing_media", media, `on conflict (listing_pk, media_key) do update set ${setAll(media, ["listing_pk", "media_key"])}`);
  }
  await db.query("delete from core.listing_media where listing_pk = $1 and rights = 'IDX / MLS' and not media_key = any($2)", [listing_pk, rec.media.map((m) => m.media_key)]);
  for (const o of rec.openHouses) {
    const oh = { listing_pk, ...o };
    await insertRow(db, "core.open_house", oh, `on conflict (listing_pk, open_house_key) do update set ${setAll(oh, ["listing_pk", "open_house_key"])}`);
  }
  // An open house that vanished from the feed is cancelled, not deleted, so an edition that held it stays explainable.
  await db.query("update core.open_house set status = 'Canceled' where listing_pk = $1 and status = 'Active' and not open_house_key = any($2)", [listing_pk, rec.openHouses.map((o) => o.open_house_key)]);
  return true;
}

/**
 * Loads one batch of RESO records. mode "full" also marks listings missing from the feed as removed.
 * Safety brake: a full run that returns under half of what is currently live fails instead of emptying the site.
 * The brake is released once after the load rule changes, because a new rule is expected to swap listings.
 * A failed run writes nothing, and does not count as a refresh.
 */
export async function loadListings(db, source, records, { mode = "incremental", minKeepRatio = 0.5, rule = null } = {}) {
  // A run the platform cut off leaves its row behind; without this no later run could start.
  await db.query("update core.sync_run set status = 'failed', finished_at = clock_timestamp(), error = 'cut off before it finished' where source_code = $1 and status = 'running' and started_at < now() - interval '20 minutes'", [source]);
  const last = (await db.query("select rule from core.sync_run where source_code = $1 and status = 'succeeded' order by finished_at desc limit 1", [source])).rows[0];
  const ruleChanged = Boolean(last) && (await db.query("select $1::jsonb is distinct from $2::jsonb as changed", [JSON.stringify(last.rule), JSON.stringify(rule)])).rows[0].changed;
  const { sync_run_id } = await insertRow(db, "core.sync_run", { source_code: source, mode, rule }, "", "sync_run_id");
  const stats = { seen: 0, written: 0, rejected: 0, removed: 0, rejections: [], unplaced: 0 };
  await db.query("begin");
  try {
    const place = placeFinder((await db.query("select * from core.place_match_rule")).rows);
    const seenAt = (await db.query("select clock_timestamp() as t")).rows[0].t;
    let high = null;
    for await (const raw of records) {
      stats.seen++;
      await db.query("savepoint rec");
      try {
        const rec = normalizeReso(raw);
        const placeId = place(rec.match);
        if (!placeId) stats.unplaced++;
        if (await writeRecord(db, source, rec, placeId, seenAt)) stats.written++;
        if (!high || rec.listing.source_modified_at > high) high = rec.listing.source_modified_at;
      } catch (err) {
        if (err.code === "42501") throw err; // source not cleared: stop everything
        await db.query("rollback to savepoint rec");
        stats.rejected++;
        stats.rejections.push({ key: raw?.ListingKey ?? null, reason: safeReason(err) });
      }
      await db.query("release savepoint rec");
    }
    if (mode === "full") {
      const live = (await db.query("select count(*)::int as n, count(*) filter (where last_seen_at < $2)::int as missing from core.listing where source_code = $1 and removed_at is null", [source, seenAt])).rows[0];
      if (!ruleChanged && live.n > 0 && (live.n - live.missing) / live.n < minKeepRatio) {
        throw new Error(`full sync would remove ${live.missing} of ${live.n} listings; stopped for review`);
      }
      stats.removed = (await db.query("update core.listing set removed_at = $2 where source_code = $1 and removed_at is null and last_seen_at < $2", [source, seenAt])).rowCount;
    }
    await db.query(
      `update core.sync_run set status = 'succeeded', finished_at = clock_timestamp(), high_water_mark = $2, rows_seen = $3, rows_written = $4, rows_rejected = $5, rows_removed = $6 where sync_run_id = $1`,
      [sync_run_id, high, stats.seen, stats.written, stats.rejected, stats.removed],
    );
    await db.query("commit");
    return stats;
  } catch (err) {
    await db.query("rollback");
    await db.query("update core.sync_run set status = 'failed', finished_at = clock_timestamp(), error = $2 where sync_run_id = $1", [sync_run_id, String(err.message).slice(0, 500)]);
    throw err;
  }
}
