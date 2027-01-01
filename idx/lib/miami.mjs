import { readFile } from "node:fs/promises";
import { anyOf, createBridge } from "./bridge.mjs";
import { loadListings } from "./load.mjs";
import { baseType } from "./normalize.mjs";
import { matchFields, placeFinder } from "./place.mjs";

const MIAMI = "MIAMI";
const LABEL = { MIAMI: "Miami" };
/** The first of these the feed offers says how new a listing is. */
const NEWEST = ["OnMarketDate", "ListingContractDate", "ModificationTimestamp"];
const CHUNK = 25;

const map = JSON.parse(await readFile(new URL("../mapping/reso-to-neon.json", import.meta.url), "utf8"));
const EXTRA = ["LivingAreaUnits", "FeedTypes", "PropertySubType"]; // read to check a record, not stored
const LINKED = ["Media", "OpenHouse"];
export const WANTED = [...new Set([...map.fields.flatMap((f) => f.reso), ...EXTRA])].filter((f) => !LINKED.includes(f));
const REQUIRED = ["ListingKey", "ModificationTimestamp", "StandardStatus", "PropertyType", "ListPrice", "City", "PostalCode", "WaterfrontYN", "Media"];
const DISPLAY_FLAGS = ["InternetEntireListingDisplayYN", "InternetAddressDisplayYN"];
const SLIM = ["ListingKey", "StandardStatus", "PropertyType", "PropertySubType", "ListPrice", "City", "PostalCode", "SubdivisionName", "StreetName", "StreetSuffix", "MLSAreaMajor", "WaterfrontYN", "InternetEntireListingDisplayYN", "FeedTypes", ...NEWEST];
if (WANTED.some((f) => map.neverStore.includes(f))) throw new Error("a private field is on the request list");

const tally = (list, key) => list.reduce((t, x) => { const k = String(key(x) ?? "not stated"); t[k] = (t[k] ?? 0) + 1; return t; }, {});
const chunks = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));
const keyOf = (r) => String(r.ListingKey);
/** "ComingSoon" and "Coming Soon" are the same status. */
const same = (a, b) => String(a ?? "").replaceAll(" ", "").toLowerCase() === b.replaceAll(" ", "").toLowerCase();

export const bridgeFromEnv = (env = process.env) => createBridge({ token: env.BRIDGE_SERVER_TOKEN, dataset: env.BRIDGE_DATA_SET });

/** Compares our field list with what the licensed dataset offers. Names only. */
export function checkFields(meta) {
  const listing = meta.Property ? "Property" : meta.Properties ? "Properties" : null;
  if (!listing) throw new Error("the dataset has no Property resource");
  const { fields, linked } = meta[listing];
  const has = (f) => fields.has(f) || linked.has(f);
  const openHouses = meta.OpenHouse ? "OpenHouse" : meta.OpenHouses ? "OpenHouses" : null;
  return {
    listing, openHouses, has,
    openHouseHas: (f) => Boolean(openHouses) && meta[openHouses].fields.has(f),
    select: WANTED.filter((f) => fields.has(f)).concat(fields.has("Media") ? ["Media"] : []),
    expand: !fields.has("Media") && linked.has("Media") ? ["Media"] : [],
    missingRequired: REQUIRED.filter((f) => !has(f)),
    missingOptional: WANTED.filter((f) => !REQUIRED.includes(f) && !has(f)),
  };
}

/** The areas and their matching rules, limited to the ones the load rule names. */
async function readRule(db, SOURCE) {
  const source = (await db.query("select ingest_enabled, display_enabled, market from core.source_system where source_code = $1", [SOURCE])).rows[0];
  const rule = (await db.query("select place_slugs, statuses, property_types, waterfront_only, min_price::float8, max_listings, priority_postals, approved_by from core.load_rule where source_code = $1", [SOURCE])).rows[0];
  if (!source || !rule) throw new Error(`the ${LABEL[SOURCE]} source or its load rule is not set up`);
  const placeRules = (await db.query("select * from core.place_match_rule")).rows;
  const places = (await db.query("select place_id, slug from core.place where slug = any($1)", [rule.place_slugs])).rows;
  const slugOf = new Map(places.map((p) => [String(p.place_id), p.slug]));
  const mine = placeRules.filter((r) => slugOf.has(String(r.place_id)));
  if (places.length !== rule.place_slugs.length || new Set(mine.map((r) => String(r.place_id))).size !== places.length) throw new Error("an area in the load rule has no place or no matching rule");
  const find = placeFinder(placeRules);
  return {
    source, rule,
    island: (r) => slugOf.get(String(find(matchFields(r)))) ?? null,
    cities: [...new Set(mine.filter((r) => r.match_field === "city").map((r) => r.match_value))],
    postals: [...new Set(mine.flatMap((r) => (r.match_field === "postal_code" ? [r.match_value] : (r.only_postal ?? []))))],
  };
}

/** Asks for the few fields the rule needs. Rows stay in memory; callers report counts only. */
async function candidates(bridge, fields, ctx, floor) {
  const rows = await bridge.all(fields.listing, {
    filter: [anyOf("StandardStatus", ctx.rule.statuses), `ListPrice ge ${floor ?? 1}`, `(${[ctx.cities.length && anyOf("City", ctx.cities), ctx.postals.length && anyOf("PostalCode", ctx.postals)].filter(Boolean).join(" or ")})`].join(" and "),
    select: SLIM.filter(fields.has),
    orderby: "ListingKey",
  });
  const seen = new Map(rows.filter((r) => r.ListingKey != null).map((r) => [keyOf(r), r])); // a page can shift while it is being read
  return [...seen.values()];
}

const idxAllowed = (fields) => (r) => !fields.has("FeedTypes") || [r.FeedTypes].flat().some((t) => /\bIDX\b/i.test(String(t ?? "")));
const inRule = (rule) => (r) =>
  rule.statuses.some((s) => same(r.StandardStatus, s)) && rule.property_types.includes(baseType(r)) && (!rule.waterfront_only || r.WaterfrontYN === true);

/**
 * Which homes are kept when more match than the limit allows: every home in a priority postal code first,
 * then the newest. An objective order, never a choice about a broker or a home.
 */
export function keepOrder(rule, fields) {
  const dateField = NEWEST.find(fields.has);
  const first = (r) => (rule.priority_postals ?? []).includes(String(r.PostalCode ?? "").slice(0, 5)) ? 0 : 1;
  const age = (r) => -(Date.parse(r[dateField]) || 0);
  return (a, b) => first(a) - first(b) || age(a) - age(b) || (keyOf(a) < keyOf(b) ? -1 : 1);
}

/**
 * Counts how many homes match the rule and how many the limit would keep. Nothing about any one home is kept, returned or logged.
 */
export async function countMiami(db, bridge, SOURCE = MIAMI) {
  const ctx = await readRule(db, SOURCE);
  const fields = checkFields(await bridge.metadata());
  const rows = await candidates(bridge, fields, ctx, ctx.rule.min_price);
  const inArea = rows.map((r) => ({ r, area: ctx.island(r) })).filter((x) => x.area);
  const allowed = inArea.filter((x) => idxAllowed(fields)(x.r));
  const matched = allowed.filter((x) => inRule(ctx.rule)(x.r));
  const order = keepOrder(ctx.rule, fields);
  const kept = [...matched].sort((a, b) => order(a.r, b.r)).slice(0, ctx.rule.max_listings);
  const perArea = (list) => Object.fromEntries(ctx.rule.place_slugs.map((s) => [s, list.filter((x) => x.area === s).length]));
  const priority = matched.filter((x) => (ctx.rule.priority_postals ?? []).includes(String(x.r.PostalCode ?? "").slice(0, 5))).length;
  const report = {
    checks: {
      "all required fields are in the feed": fields.missingRequired.length === 0,
      "display choices are in the feed": DISPLAY_FLAGS.every(fields.has),
      "every area has at least one home": ctx.rule.place_slugs.every((s) => matched.some((x) => x.area === s)),
      "everything that matches fits the limit": matched.length <= ctx.rule.max_listings,
      "the priority postal codes fit the limit": priority <= ctx.rule.max_listings,
    },
    limit: ctx.rule.max_listings,
    matching: matched.length,
    wouldLoad: kept.length,
    matchingByArea: perArea(matched),
    wouldLoadByArea: perArea(kept),
    funnel: { forSaleInTheSearchArea: rows.length, inAnApprovedArea: inArea.length, clearedForIdx: allowed.length, matchTheRule: matched.length },
    status: tally(matched, (x) => x.r.StandardStatus),
    matchingByType: tally(matched, (x) => baseType(x.r)),
    wouldLoadByType: tally(kept, (x) => baseType(x.r)),
    homeTypes: tally(matched, (x) => x.r.PropertySubType),
    propertyTypesSeen: tally(allowed, (x) => x.r.PropertyType),
    sellerAllowsInternet: tally(matched, (x) => x.r.InternetEntireListingDisplayYN),
    fields: { missingRequired: fields.missingRequired, missingOptional: fields.missingOptional, idxFlagPresent: fields.has("FeedTypes"), openHouses: Boolean(fields.openHouses), newestBy: NEWEST.find(fields.has) },
    bridgeCalls: bridge.calls(),
  };
  return finish(db, SOURCE, "count", report, ["all required fields are in the feed"]);
}

const OH_FIELDS = ["ListingKey", "OpenHouseKey", "OpenHouseStartTime", "OpenHouseEndTime", "OpenHouseStatus", "OpenHouseType", "OpenHouseRemarks", "ShowingAgentFirstName", "ShowingAgentLastName", "ModificationTimestamp"];

/** Loads the approved batch. Does nothing at all, and does not contact Bridge, while Miami is switched off. */
export async function syncMiami(db, makeBridge, SOURCE = MIAMI) {
  const ctx = await readRule(db, SOURCE);
  if (!ctx.source.ingest_enabled) return { skipped: `${LABEL[SOURCE]} loading is switched off` };
  if (!ctx.rule.approved_by) throw new Error("the load rule has not been approved");

  const bridge = makeBridge();
  const fields = checkFields(await bridge.metadata());
  if (fields.missingRequired.length) throw new Error(`required fields missing from the feed: ${fields.missingRequired.join(", ")}`);

  const { rule } = ctx;
  const matched = (await candidates(bridge, fields, ctx, rule.min_price)).filter((r) => ctx.island(r) && idxAllowed(fields)(r) && inRule(rule)(r));
  matched.sort(keepOrder(rule, fields));
  const keys = matched.slice(0, rule.max_listings).map(keyOf);
  if (!keys.length) throw new Error("no home matched the rule");

  const records = new Map();
  for (const part of chunks(keys, CHUNK)) {
    for (const r of await bridge.all(fields.listing, { filter: anyOf("ListingKey", part), select: fields.select, expand: fields.expand })) {
      if (part.includes(keyOf(r))) records.set(keyOf(r), { ...r, StandardStatus: rule.statuses.find((s) => same(r.StandardStatus, s)) ?? r.StandardStatus, OpenHouse: [] });
    }
  }
  // A shift between the two questions is normal; a large gap means an answer went missing.
  if (records.size < keys.length * 0.95) throw new Error(`the feed returned ${records.size} of ${keys.length} homes asked for`);

  // Any open-house failure stops the run: loading without them would cancel every open house.
  const openHouses = fields.openHouses && ["ListingKey", "OpenHouseKey", "OpenHouseStartTime", "OpenHouseEndTime"].every(fields.openHouseHas);
  if (openHouses) {
    for (const part of chunks([...records.keys()], CHUNK)) {
      for (const o of await bridge.all(fields.openHouses, { filter: anyOf("ListingKey", part), select: OH_FIELDS.filter(fields.openHouseHas) })) {
        records.get(keyOf(o))?.OpenHouse.push(o);
      }
    }
  }

  // Re-check on the full record: a home can change between the two questions.
  const batch = [...records.values()].filter((r) => ctx.island(r) && idxAllowed(fields)(r) && inRule(rule)(r) && Number(r.ListPrice) >= (rule.min_price ?? 1));
  const stats = await loadListings(db, SOURCE, batch, { mode: "full", rule });
  const live = (await db.query(
    `select count(*)::int as homes, count(*) filter (where p.place_id is null)::int as unplaced, count(*) filter (where l.list_price < $2 or ($3 and l.waterfront is not true))::int as outside,
       count(*) filter (where l.list_office_name is null or coalesce(l.list_office_phone, l.list_office_email) is null)::int as no_broker,
       count(*) filter (where l.internet_display)::int as may_show, count(*) filter (where l.address_display)::int as may_show_address,
       count(*) filter (where not exists (select 1 from core.listing_media m where m.listing_pk = l.listing_pk))::int as no_photo
     from core.listing l join core.property p using (property_id) where l.source_code = $1 and l.removed_at is null`, [SOURCE, rule.min_price ?? 1, rule.waterfront_only])).rows[0];
  const byArea = (await db.query("select pl.slug, count(*)::int as homes from core.listing l join core.property p using (property_id) join core.place pl using (place_id) where l.source_code = $1 and l.removed_at is null group by 1 order by 1", [SOURCE])).rows;
  const report = {
    checks: {
      "within the limit": live.homes > 0 && live.homes <= rule.max_listings,
      "stored equals sent": live.homes === stats.seen - stats.rejected,
      "no record was refused": stats.rejected === 0,
      "every home has an area": live.unplaced === 0,
      "every home fits the rule": live.outside === 0,
      "nothing is shown on the site": !ctx.source.display_enabled,
      "every home names its broker and a contact": live.no_broker === 0,
      "every home has a photograph": live.no_photo === 0,
    },
    matched: matched.length, sent: stats.seen, written: stats.written, refused: stats.rejected, removed: stats.removed, stored: live.homes,
    refusedBecause: tally(stats.rejections, (r) => r.reason),
    byArea: Object.fromEntries(byArea.map((r) => [r.slug, r.homes])),
    sellerAllowsInternet: live.may_show, sellerAllowsAddress: live.may_show_address, withoutBrokerContact: live.no_broker, withoutPhotograph: live.no_photo,
    openHousesIncluded: openHouses, missingOptionalFields: fields.missingOptional, bridgeCalls: bridge.calls(),
  };
  return finish(db, SOURCE, "load", report, ["within the limit", "stored equals sent", "every home has an area", "every home fits the rule"]);
}

async function finish(db, SOURCE, kind, report, mustPass) {
  const passed = mustPass.every((c) => report.checks[c]);
  await db.query("insert into core.feed_report (source_code, kind, passed, report) values ($1, $2, $3, $4)", [SOURCE, kind, passed, JSON.stringify(report)]);
  return { kind, passed, ...report };
}
