-- IH-UX-13 · 0011 · James & Miriam's "Three reasons to own it" and "Our notes" for a home. Additive only.
-- Written by James & Miriam in the Selection Studio (owner-authored, never generated); shown under "Why we chose it".
alter table editorial.selection add column if not exists reasons text[] not null default '{}'
  check (cardinality(reasons) <= 3);
alter table editorial.selection add column if not exists notes text check (notes is null or char_length(notes) <= 700);

-- core.published_selection was expanded from "select sel.*" when created; refresh it so it carries the new fields.
create or replace view core.published_selection as
select sel.* from editorial.selection sel
join core.listing l using (listing_pk) join core.source_system s using (source_code)
where sel.stage = 'published' and (sel.basis <> 'mls_cleared_curation' or s.curation_cleared);

create or replace view public_api.listing as
select core.market_of_region(reg.slug) as market, l.listing_pk, l.property_id,
  -- a withheld address must not leak through the web address either
  case when l.address_display then p.slug else lower(l.property_id) end as slug,
  case when l.address_display then p.street_address end as street_address,
  case when l.address_display then p.unit end as unit,
  case when l.address_display then p.latitude end as latitude,
  case when l.address_display then p.longitude end as longitude,
  p.city, p.postal_code, p.property_type,
  pl.slug as place_slug, pl.name as place_name, isl.slug as island_slug, isl.name as island_name,
  reg.slug as region_slug, reg.name as region_name,
  l.standard_status, l.listing_type, l.list_price, l.bedrooms, l.bathrooms, l.living_area_sqft, l.lot_acres, l.year_built,
  l.waterfront, l.waterfront_ft, l.waterfront_features, l.dock, l.boat_lift, l.pool,
  l.association_fee, l.association_fee_freq, l.annual_tax, l.public_remarks,
  l.mls_number, l.list_office_name, l.list_office_phone, l.list_office_email, l.list_agent_name,
  l.valuation_display, l.comment_display,
  l.attribution_note, l.disclaimer, l.data_as_of, l.source_modified_at,
  coalesce(sel.is_favorite, false) as is_favorite, sel.featured_rank, sel.sanity_document_id as editorial_document_id,
  (sel.selection_id is not null) as is_selected,
  sel.tagline, sel.reasons, sel.notes
from core.displayable_listing l
join core.property p using (property_id)
join core.place pl on pl.place_id = p.place_id
join core.place isl on isl.place_id = case when pl.place_type = 'community' then pl.parent_id else pl.place_id end
join core.place reg on reg.place_id = isl.parent_id
left join core.published_selection sel on sel.listing_pk = l.listing_pk
where pl.publication_status = 'Approved' and isl.publication_status = 'Approved' and reg.publication_status = 'Approved'
  -- a home reported by one MLS never appears in the other market's search
  and (l.source_market is null or l.source_market = core.market_of_region(reg.slug));

-- Refresh the market views so they carry the new fields too.
create or replace view site_miami.listing as select * from public_api.listing where market = 'miami';
create or replace view site_keys.listing as select * from public_api.listing where market = 'florida-keys';

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 11 then 'PASS' else 'FAIL' end, count(*) || ' of 11 applied' from ops.migration
  union all select 'Islands and regions', case when count(*) = 49 then 'PASS' else 'FAIL' end, count(*) || ' places' from core.place
  union all select 'Approved Miami islands', case when count(*) = 16 then 'PASS' else 'FAIL' end, count(*) || ' of 16'
    from core.load_rule r join core.place p on p.slug = any(r.place_slugs) and p.publication_status = 'Approved' where r.source_code = 'MIAMI'
  union all select 'Limited logins', case when count(*) = 4 then 'PASS' else 'NOT YET' end, count(*) || ' of 4 created'
    from pg_roles where rolname in ('papagno_ingest','papagno_web','papagno_studio','papagno_agent') and rolcanlogin
  union all select 'Florida Keys feed is off', case when not ingest_enabled and not display_enabled then 'PASS' else 'FAIL' end, 'loading ' || case when ingest_enabled then 'on' else 'off' end from core.source_system where source_code = 'FLKEYS'
  union all select 'Miami loading', case when ingest_enabled then 'ON' else 'OFF' end,
    (select count(*) from core.listing where source_code = 'MIAMI' and removed_at is null) || ' listings stored' from core.source_system where source_code = 'MIAMI'
  union all select 'Miami limit', 'INFO', max_listings || ' listings, from $' || coalesce(trim(to_char(min_price, 'FM999,999,999,999')), '(not set)') from core.load_rule where source_code = 'MIAMI'
  union all select 'Miami display', case when display_enabled then 'ON' else 'OFF' end,
    case when disclaimer is null then 'no disclaimer on file' else 'disclaimer on file' end from core.source_system where source_code = 'MIAMI'
  union all select 'Selections approved', 'INFO', count(*) || ' published' from editorial.selection where stage = 'published'
$$;

revoke execute on all functions in schema ops from public;
