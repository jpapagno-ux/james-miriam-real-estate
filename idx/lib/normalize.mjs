import { createHash } from "node:crypto";
import { matchFields } from "./place.mjs";

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const pos = (v) => { const n = num(v); return n !== null && n > 0 ? n : null; };
const bool = (v) => (typeof v === "boolean" ? v : null);
const list = (v) => (Array.isArray(v) ? v.map(String) : typeof v === "string" && v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const when = (v) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : null);

/** The MLS type to the site's word for the property. A rental is a residence that is for rent. */
const TYPES = { Residential: "Residence", "Residential Lease": "Residence", "Residential Income": "Multi-Family", Land: "Vacant Lot" };

/**
 * The MLS's own type, reduced to the load rule's words. Miami lists land as "Land/Boat Docks":
 * lots count as Land; boat slips and docks sold on their own are left out.
 */
export function baseType(r) {
  if (r.PropertyType === "Land/Boat Docks") return /dock|slip|marina|mooring/i.test(String(r.PropertySubType ?? "")) ? null : "Land";
  return r.PropertyType ?? null;
}

export class Rejected extends Error {}

/**
 * One RESO Property record (with Media and OpenHouse expanded) to Neon's shape.
 * Works from an allow-list: a field that is not named here is never stored, so
 * private remarks, lockbox and owner details cannot reach the database.
 */
export function normalizeReso(r) {
  const listingKey = text(r.ListingKey);
  if (!listingKey) throw new Rejected("no ListingKey");
  const modified = when(r.ModificationTimestamp);
  if (!modified) throw new Rejected("no ModificationTimestamp");
  const type = baseType(r);
  if (!TYPES[type]) throw new Rejected(`property type out of scope: ${r.PropertyType}`);
  if (r.LivingAreaUnits && !/^sq(uare|\.)? ?f(ee)?t\.?$/i.test(r.LivingAreaUnits)) throw new Rejected(`living area in ${r.LivingAreaUnits}`);

  const parts = [r.StreetNumber, r.StreetDirPrefix, r.StreetName, r.StreetSuffix, r.StreetDirSuffix].map((x) => text(x == null ? null : String(x)));
  const street = parts[0] && parts[2] ? parts.filter(Boolean).join(" ") : text(r.UnparsedAddress);
  if (!street) throw new Rejected("no address");

  const full = num(r.BathroomsFull);
  const half = num(r.BathroomsHalf);
  const sqftLot = pos(r.LotSizeSquareFeet);

  const out = {
    listing: {
      listing_key: listingKey,
      mls_number: text(r.ListingId),
      standard_status: text(r.StandardStatus),
      listing_type: type === "Residential Lease" ? "For Rent" : "For Sale",
      list_price: pos(r.ListPrice),
      original_list_price: pos(r.OriginalListPrice),
      bedrooms: num(r.BedroomsTotal),
      bathrooms: full === null ? null : full + (half ?? 0) * 0.5,
      living_area_sqft: pos(r.LivingArea) && Math.round(r.LivingArea),
      lot_acres: num(r.LotSizeAcres) ?? (sqftLot ? Number((sqftLot / 43560).toFixed(4)) : null),
      year_built: pos(r.YearBuilt),
      waterfront: bool(r.WaterfrontYN),
      waterfront_features: list(r.WaterfrontFeatures),
      pool: bool(r.PoolPrivateYN),
      association_fee: num(r.AssociationFee),
      association_fee_freq: text(r.AssociationFeeFrequency),
      annual_tax: num(r.TaxAnnualAmount),
      public_remarks: text(r.PublicRemarks),
      list_office_name: text(r.ListOfficeName),
      list_office_phone: text(r.ListOfficePhone),
      list_office_email: text(r.ListOfficeEmail),
      list_agent_name: text(r.ListAgentFullName),
      // Seller choices: only an explicit true shows anything
      internet_display: r.InternetEntireListingDisplayYN === true,
      address_display: r.InternetAddressDisplayYN === true,
      valuation_display: r.InternetAutomatedValuationDisplayYN === true,
      comment_display: r.InternetConsumerCommentYN === true,
      source_modified_at: modified,
      photos_changed_at: when(r.PhotosChangeTimestamp),
    },
    property: {
      street_address: street,
      unit: text(r.UnitNumber),
      city: text(r.City),
      county: text(r.CountyOrParish),
      postal_code: text(r.PostalCode)?.slice(0, 5) ?? null,
      parcel_number: text(r.ParcelNumber),
      latitude: num(r.Latitude),
      longitude: num(r.Longitude),
      property_type: r.NewConstructionYN === true && type === "Residential" ? "New Construction" : TYPES[type],
    },
    match: matchFields(r),
    media: (r.Media ?? [])
      .filter((m) => text(m.MediaURL) && (!m.MediaCategory || m.MediaCategory === "Photo"))
      .map((m, i) => ({ media_key: text(m.MediaKey) ?? `order-${m.Order ?? i}`, url: m.MediaURL, sort_order: num(m.Order) ?? i, caption: text(m.LongDescription) })),
    openHouses: (r.OpenHouse ?? [])
      .map((o) => ({
        open_house_key: text(o.OpenHouseKey),
        starts_at: when(o.OpenHouseStartTime),
        ends_at: when(o.OpenHouseEndTime),
        status: { Active: "Active", Ended: "Ended" }[o.OpenHouseStatus] ?? "Canceled",
        audience: o.OpenHouseType === "Public" ? "Public" : o.OpenHouseType === "Broker" ? "Broker" : "Private",
        host: text(o.ShowingAgentFirstName) && text(o.ShowingAgentLastName) ? `${o.ShowingAgentFirstName} ${o.ShowingAgentLastName}` : null,
        remarks: text(o.OpenHouseRemarks),
        source_modified_at: when(o.ModificationTimestamp),
      }))
      .filter((o) => o.open_house_key && o.starts_at && o.ends_at && o.ends_at > o.starts_at),
  };
  out.listing.content_hash = createHash("sha256").update(JSON.stringify([out.listing, out.property, out.media, out.openHouses])).digest("hex");
  return out;
}
