-- IH-IDX-01A · 0004 · Least-access roles. These cannot log in and hold no password.
-- Login users are created outside the repository; see docs/ih-idx-01a/credentials.md.
do $$
declare r text;
begin
  foreach r in array array['ih_web','ih_ingest','ih_studio','ih_agent'] loop
    if not exists (select 1 from pg_roles where rolname = r) then execute format('create role %I nologin', r); end if;
  end loop;
end $$;

revoke all on schema public from public;
revoke execute on all functions in schema core, editorial from public;
grant execute on function core.market_of_region(text) to ih_web, ih_studio, ih_agent; -- used inside the views

-- Website: one market at a time, plus the market figures. Never the views that hold both markets.
grant usage on schema site_miami, site_keys, public_api to ih_web;
grant select on all tables in schema site_miami, site_keys to ih_web;
grant select on public_api.market_figure to ih_web;

-- Conversation agent: one view.
grant usage on schema agent_api to ih_agent;
grant select on agent_api.listing_facts to ih_agent;

-- Loader: write listings, never licences or editorial choices, never delete a listing.
grant usage on schema core to ih_ingest;
grant select on all tables in schema core to ih_ingest;
grant insert, update on core.property, core.listing, core.listing_media, core.open_house, core.sync_run to ih_ingest;
grant insert on core.feed_report to ih_ingest;
grant delete on core.listing_media, core.open_house to ih_ingest;
grant insert on core.listing_event to ih_ingest;
grant usage on all sequences in schema core to ih_ingest;

-- Property Selection Studio: read listings, manage editorial choices, never change MLS facts.
grant usage on schema core, editorial, public_api to ih_studio;
grant select on all tables in schema core, editorial, public_api to ih_studio;
grant insert, update on editorial.collection, editorial.selection, editorial.weekend_edition, editorial.weekend_item to ih_studio;
grant insert, update, delete on editorial.collection_item to ih_studio;
grant usage on all sequences in schema editorial to ih_studio;
grant execute on function editorial.build_weekend_edition(date) to ih_studio;

-- The real sources, both switched off. Permissions as James reported them on 2026-12-23 (decisions AD-48 and AD-49).
insert into core.source_system (source_code, name, kind, platform, market, dataset_code, license_status, agreement_ref, display_priority,
    curation_cleared, coming_soon_allowed, closed_allowed, ai_search_allowed, ai_use_allowed, permission_note) values
  ('MIAMI', 'MIAMI Association of REALTORS / Southeast Florida MLS', 'mls', 'bridge', 'miami', 'env:BRIDGE_DATA_SET', 'approved',
     'Bridge: Agent 2024 Member Data License Agreement - No Third Party Vendor (completed 2026-12-21)', 20,
     true, true, true, true, true,
     'AD-48, reported by James Papagno 2026-12-23. The MLS''s written answer is not on file here. Display rules, disclaimer and logo pending: required before any listing is shown.'),
  ('FLKEYS', 'Florida Keys MLS (MLKAR)', 'mls', 'spark', 'florida-keys', null, 'not_requested', null, 10,
     true, false, false, true, false,
     'AD-49, reported by James Papagno 2026-12-23. Never on the same results page as Miami. The assistant may run a search but not read listing facts. Coming Soon and closed homes not answered. Feed not requested yet.'),
  ('MANUAL', 'Entered by the Papagno Team', 'manual', null, null, null, 'not_applicable', null, 5,
     false, false, false, false, false, null);
update core.source_system set ingest_enabled = true, display_enabled = true where source_code = 'MANUAL';

-- The proposed first Miami load: the 16 approved Miami-Dade islands. No price and no approval yet, so it cannot run.
insert into core.load_rule (source_code, place_slugs, statuses, property_types) values ('MIAMI',
  array['key-biscayne','fisher-island','grove-isle','brickell-key','star-island','palm-island','hibiscus-island','venetian-islands',
        'sunset-islands','miami-beach','la-gorce-island','allison-island','normandy-isles','north-bay-village','indian-creek','bay-harbor-islands'],
  array['Active','Coming Soon'], array['Residential','Land']);
