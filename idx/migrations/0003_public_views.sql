-- IH-IDX-01A · 0003 · What the website and the conversation agent may read.
-- Every rule about what may be shown lives here once, not in page code.
-- public_api holds both markets together and is not open to the website. The website reads site_miami or
-- site_keys (end of this file), so a page cannot mix Miami and Florida Keys listings by mistake.

create function core.market_of_region(region text) returns text language sql immutable as $$
  select case when region = 'florida-keys' then 'florida-keys'
              when region in ('miami-dade','greater-fort-lauderdale') then 'miami' end $$;

-- A published choice stops counting the moment the MLS clearance behind it is withdrawn.
create view core.published_selection as
select sel.* from editorial.selection sel
join core.listing l using (listing_pk) join core.source_system s using (source_code)
where sel.stage = 'published' and (sel.basis <> 'mls_cleared_curation' or s.curation_cleared);

-- One row per home that may be shown now. A source that has not refreshed inside its limit
-- (12 hours for MLS data) drops out by itself instead of showing stale listings.
create view core.displayable_listing as
select distinct on (l.property_id, l.listing_type) l.*, s.attribution_note, s.disclaimer, s.kind as source_kind, s.market as source_market, s.ai_use_allowed,
       coalesce(r.finished_at, l.last_seen_at) as data_as_of
from core.listing l
join core.source_system s using (source_code)
left join lateral (
  select finished_at from core.sync_run
  where source_code = l.source_code and status = 'succeeded' order by finished_at desc limit 1
) r on true
where s.display_enabled
  and l.internet_display
  and l.removed_at is null
  -- Coming Soon and closed homes only where that MLS allows them, and closed homes only when selected
  and (l.standard_status in ('Active','Active Under Contract','Pending')
    or (l.standard_status = 'Coming Soon' and s.coming_soon_allowed)
    or (l.standard_status = 'Closed' and s.closed_allowed
        and exists (select 1 from core.published_selection ps where ps.listing_pk = l.listing_pk)))
  and l.list_price is not null
  and (s.kind = 'manual' or r.finished_at > now() - make_interval(hours => s.max_age_hours))
  -- MLS rule: an MLS listing without a named firm and a phone or email may not be shown at all
  and (s.kind = 'manual' or (l.list_office_name is not null and coalesce(l.list_office_phone, l.list_office_email) is not null))
  -- hand-entered homes appear only when their selection is published, with its basis on record
  and (s.kind <> 'manual' or exists (select 1 from core.published_selection ps where ps.listing_pk = l.listing_pk))
order by l.property_id, l.listing_type, s.display_priority, l.source_modified_at desc;

create view public_api.listing as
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
  coalesce(sel.is_favorite, false) as is_favorite, sel.featured_rank, sel.sanity_document_id as editorial_document_id
from core.displayable_listing l
join core.property p using (property_id)
join core.place pl on pl.place_id = p.place_id
join core.place isl on isl.place_id = case when pl.place_type = 'community' then pl.parent_id else pl.place_id end
join core.place reg on reg.place_id = isl.parent_id
left join core.published_selection sel on sel.listing_pk = l.listing_pk
where pl.publication_status = 'Approved' and isl.publication_status = 'Approved' and reg.publication_status = 'Approved'
  -- a home reported by one MLS never appears in the other market's search
  and (l.source_market is null or l.source_market = core.market_of_region(reg.slug));

create view public_api.listing_media as
select l.market, m.listing_pk, m.media_pk, m.url, m.cloudinary_id, m.sort_order, m.category, m.caption, m.alt_text, m.is_hero
from core.listing_media m join public_api.listing l using (listing_pk)
where m.rights_cleared;

create view public_api.open_house as
select l.market, oh.open_house_pk, oh.listing_pk, l.property_id, l.slug, l.island_slug, l.island_name, l.street_address,
       l.list_price, oh.starts_at, oh.ends_at, oh.host, oh.remarks, l.list_office_name, l.data_as_of
from core.open_house oh join public_api.listing l using (listing_pk)
where oh.status = 'Active' and oh.audience = 'Public' and oh.ends_at > now()
  and l.standard_status in ('Active','Active Under Contract');

create view public_api.collection_listing as
select c.slug as collection_slug, c.name as collection_name, c.sanity_document_id, ci.sort_order, l.*
from editorial.collection c
join editorial.collection_item ci using (collection_id)
join core.published_selection s on s.selection_id = ci.selection_id
join public_api.listing l using (listing_pk)
where c.publication_status = 'Approved' and c.selection_method = 'curated'
union all
select c.slug, c.name, c.sanity_document_id, 100, l.*
from editorial.collection c
join public_api.listing l on
      (not c.criteria ? 'waterfront'    or l.waterfront = (c.criteria->>'waterfront')::boolean)
  and (not c.criteria ? 'dock'          or l.dock = (c.criteria->>'dock')::boolean)
  and (not c.criteria ? 'region'        or l.region_slug = c.criteria->>'region')
  and (not c.criteria ? 'property_type' or l.property_type = c.criteria->>'property_type')
  and (not c.criteria ? 'min_price'     or l.list_price >= (c.criteria->>'min_price')::numeric)
  and (not c.criteria ? 'max_price'     or l.list_price <= (c.criteria->>'max_price')::numeric)
where c.publication_status = 'Approved' and c.selection_method = 'objective_rule';

-- A typo in a rule must not quietly widen a collection to every home.
alter table editorial.collection add constraint known_criteria check (
  criteria is null or (jsonb_typeof(criteria) = 'object' and criteria <> '{}'::jsonb
    and criteria - array['waterfront','dock','region','property_type','min_price','max_price'] = '{}'::jsonb));

create view public_api.weekend_edition as
select e.friday, e.sanity_document_id, wi.sort_order, oh.*
from editorial.weekend_edition e
join editorial.weekend_item wi using (edition_id)
join public_api.open_house oh using (open_house_pk)
where e.status = 'Approved' and wi.included;

create view public_api.market_figure as
select pl.slug as place_slug, pl.name as place_name, f.measure, f.period_start, f.period_end, f.value, f.source_name, f.source_url, f.published_on
from core.market_figure f join core.place pl using (place_id)
where f.approved_by is not null and pl.publication_status = 'Approved';

-- One schema per market. These are the only listing views the website can open.
create schema site_miami;
create schema site_keys;
do $$
declare v text;
begin
  foreach v in array array['listing','listing_media','open_house','collection_listing','weekend_edition'] loop
    execute format('create view site_miami.%1$I as select * from public_api.%1$I where market = ''miami''', v);
    execute format('create view site_keys.%1$I as select * from public_api.%1$I where market = ''florida-keys''', v);
  end loop;
end $$;

-- The assistant sees listing facts only from sources that allow it, and only while the home may be shown.
create schema agent_api;
create view agent_api.listing_facts as
select pl.market, pl.property_id, pl.slug, pl.island_slug, pl.island_name, pl.street_address, pl.standard_status, pl.list_price,
       pl.bedrooms, pl.bathrooms, pl.living_area_sqft, pl.waterfront, pl.dock, pl.pool,
       pl.list_office_name, pl.disclaimer, pl.data_as_of
from public_api.listing pl join core.listing l using (listing_pk) join core.source_system s using (source_code)
where s.ai_use_allowed;
