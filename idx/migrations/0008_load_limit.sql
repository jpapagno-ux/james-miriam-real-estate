-- IH-IDX-01D · 0008 · Lift the 250-listing test cap. Additive only.
-- The first load was capped at 250 as a test. James chose a $1M floor (about 800 homes), and the
-- database will grow to the full feed, so the cap now allows up to 5,000 and is set by one line.
alter table core.load_rule drop constraint if exists load_rule_max_listings_check;
alter table core.load_rule add constraint load_rule_max_listings_check check (max_listings between 1 and 5000);

create function ops.set_miami_limit(p_limit int) returns text language plpgsql set search_path = pg_catalog as $$
begin
  if p_limit is null or p_limit < 1 or p_limit > 5000 then
    raise exception 'Choose a limit between 1 and 5000.';
  end if;
  update core.load_rule set max_listings = p_limit where source_code = 'MIAMI';
  return format('Miami limit is now %s listings. It takes effect at the next miami-sync run.', p_limit);
end $$;

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 8 then 'PASS' else 'FAIL' end, count(*) || ' of 8 applied' from ops.migration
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
