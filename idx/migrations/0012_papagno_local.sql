-- JPMP-IDX-01 · 0012 · Papagno Team local rule. Runs once on a new, empty database.
-- Turns the shared loader into this site's loader: one feed (Miami, through Miriam Papagno's Bridge access),
-- four local areas (zip 33176, Kendall, Pinecrest, Palmetto Bay); homes for sale, rentals, land and 2-4 family;
-- no price floor, no waterfront test.
-- Nothing loads until ops.start_miami_load(...) is run by the owner, and nothing shows until ops.enable_miami_display(...).

-- One feed only. The second feed and its website views are removed; this site has a single market.
delete from core.source_system where source_code = 'FLKEYS';
update core.source_system set name = 'Entered by the Papagno Team' where source_code = 'MANUAL';

-- The licence on file must be the one this site loads under. It is recorded by the owner when loading is switched on.
update core.source_system
   set license_status = 'requested', agreement_ref = null, rules_reviewed_on = null, rules_reviewed_by = null,
       curation_cleared = false, coming_soon_allowed = true, closed_allowed = false, ai_search_allowed = false, ai_use_allowed = false,
       permission_note = 'JPMP-IDX-01. Feed access is Miriam Papagno''s. No MLS permission beyond showing IDX listings is recorded here yet.'
 where source_code = 'MIAMI';

-- Places may now be a local area (a zip code or a village), not only an island.
alter table core.place drop constraint place_place_type_check;
alter table core.place add constraint place_place_type_check check (place_type in ('region','island','community','area'));

-- The load rule: which postal codes are always taken first when the limit is reached, no price floor needed.
alter table core.load_rule add column priority_postals text[] not null default '{}';
alter table core.load_rule drop constraint load_rule_check1; -- approval no longer needs a price floor
alter table core.load_rule drop constraint load_rule_max_listings_check;
alter table core.load_rule add constraint load_rule_max_listings_check check (max_listings between 1 and 5000);

insert into core.place (slug, name, place_type, parent_id, sort_order, publication_status) values
  ('miami-dade', 'Miami-Dade', 'region', null, 1, 'Approved');
insert into core.place (slug, name, place_type, parent_id, sort_order, publication_status)
select v.slug, v.name, 'area', r.place_id, v.n, 'Approved'
from (values ('zip-33176', '33176', 1), ('kendall', 'Kendall', 2), ('pinecrest', 'Pinecrest', 3), ('palmetto-bay', 'Palmetto Bay', 4)) v(slug, name, n)
cross join (select place_id from core.place where slug = 'miami-dade') r;

-- How a listing finds its area. Lower priority number wins, so a zip code is checked before the village name.
-- The MLS files Kendall homes under the city "Miami", so Kendall is defined by its zip codes (33176 is its own area).
insert into core.place_match_rule (place_id, match_field, match_type, match_value, priority)
select p.place_id, v.f, 'exact', v.val, v.pri
from (values
  ('zip-33176', 'postal_code', '33176', 10),
  ('kendall', 'postal_code', '33173', 20), ('kendall', 'postal_code', '33183', 20), ('kendall', 'postal_code', '33186', 20),
  ('pinecrest', 'city', 'Pinecrest', 50), ('pinecrest', 'city', 'Village of Pinecrest', 50),
  ('palmetto-bay', 'city', 'Palmetto Bay', 50), ('palmetto-bay', 'city', 'Village of Palmetto Bay', 50)
) v(slug, f, val, pri)
join core.place p on p.slug = v.slug;

update core.load_rule
   set place_slugs = array['zip-33176','kendall','pinecrest','palmetto-bay'], statuses = array['Active','Coming Soon'],
       property_types = array['Residential','Residential Lease','Residential Income','Land'], waterfront_only = false, min_price = null, max_listings = 750,
       priority_postals = array['33176'], approved_by = null, approved_on = null
 where source_code = 'MIAMI';

-- Owner commands. Each answers in one plain sentence.
drop function ops.start_miami_load(numeric, text);
create function ops.start_miami_load(p_agreement text, p_approved_by text) returns text
language plpgsql set search_path = pg_catalog as $$
begin
  if coalesce(trim(p_agreement), '') = '' or coalesce(trim(p_approved_by), '') = '' then
    raise exception 'Give the name and date of the Bridge data licence agreement, and who is approving the load.';
  end if;
  update core.load_rule set approved_by = trim(p_approved_by), approved_on = current_date where source_code = 'MIAMI';
  update core.source_system set license_status = 'approved', agreement_ref = trim(p_agreement), ingest_enabled = true where source_code = 'MIAMI';
  return format('Loading is ON: homes for sale, rentals, land and 2-4 family in 33176, Kendall, Pinecrest and Palmetto Bay, at most %s listings. Display is %s.',
    (select max_listings from core.load_rule where source_code = 'MIAMI'),
    (select case when display_enabled then 'ON' else 'OFF' end from core.source_system where source_code = 'MIAMI'));
end $$;

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 12 then 'PASS' else 'FAIL' end, count(*) || ' of 12 applied' from ops.migration
  union all select 'Local areas', case when count(*) = 4 then 'PASS' else 'FAIL' end, count(*) || ' of 4 approved'
    from core.load_rule r join core.place p on p.slug = any(r.place_slugs) and p.publication_status = 'Approved' where r.source_code = 'MIAMI'
  union all select 'Limited logins', case when count(*) = 4 then 'PASS' else 'NOT YET' end, count(*) || ' of 4 created'
    from pg_roles where rolname in ('papagno_ingest','papagno_web','papagno_studio','papagno_agent') and rolcanlogin
  union all select 'One feed only', case when count(*) = 1 then 'PASS' else 'FAIL' end, count(*) || ' MLS source' from core.source_system where kind = 'mls'
  union all select 'Licence on file', case when agreement_ref is null then 'NOT YET' else 'PASS' end, coalesce(agreement_ref, 'recorded when loading is switched on') from core.source_system where source_code = 'MIAMI'
  union all select 'Loading', case when ingest_enabled then 'ON' else 'OFF' end,
    (select count(*) from core.listing where source_code = 'MIAMI' and removed_at is null) || ' listings stored' from core.source_system where source_code = 'MIAMI'
  union all select 'Limit', 'INFO', max_listings || ' listings, ' || array_to_string(priority_postals, ', ') || ' first' from core.load_rule where source_code = 'MIAMI'
  union all select 'Display', case when display_enabled then 'ON' else 'OFF' end,
    case when disclaimer is null then 'no disclaimer on file' else 'disclaimer on file' end from core.source_system where source_code = 'MIAMI'
  union all select 'Selections approved', 'INFO', count(*) || ' published' from editorial.selection where stage = 'published'
$$;

revoke execute on all functions in schema ops from public;
