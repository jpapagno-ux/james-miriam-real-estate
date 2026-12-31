-- IH-D02B · 0006 · Editorial approval record and verified waterfront facts. Additive only.
--
-- Sanity holds the words (ihListingEditorial). This database holds the decision that a given
-- Sanity revision may be shown, who made it, and when. The website shows editorial only when the
-- exact revision it fetched has an active approval here AND the home may be shown now
-- (public_api.listing already enforces licence, status, freshness and attribution).
-- A change in Sanity creates a new revision, which has no approval until it is reviewed again.

create table editorial.curation_approval (
  approval_id                 bigint generated always as identity primary key,
  property_id                 text not null references core.property,
  sanity_document_id          text not null check (sanity_document_id !~ '^drafts\.'),   -- published documents only
  sanity_revision             text not null check (length(sanity_revision) between 8 and 64),
  facts_verified_by           text not null,
  facts_verified_at           timestamptz not null,
  rights_verified_by          text not null,
  rights_verified_at          timestamptz not null,
  approved_by                 text not null,      -- owner acceptance (James Papagno)
  approved_at                 timestamptz not null default now(),
  james_perspective_approved  boolean not null default false,  -- the quote may carry James's name
  revoked_at                  timestamptz,
  revoked_by                  text,
  revoked_reason              text,
  check (facts_verified_at <= approved_at and rights_verified_at <= approved_at),
  check ((revoked_at is null) = (revoked_by is null)),
  check (revoked_at is null or revoked_reason is not null)
);
-- At most one live approval per home: approving a new revision means revoking the old one first.
create unique index one_active_approval_per_property on editorial.curation_approval (property_id) where revoked_at is null;
create index curation_approval_document on editorial.curation_approval (sanity_document_id, sanity_revision);

-- The record is an audit trail: no deletes, and the only permitted change is revoking it once.
create function editorial.guard_curation_approval() returns trigger language plpgsql as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'approval records are kept; revoke instead' using errcode = 'insufficient_privilege';
  end if;
  if old.revoked_at is not null then
    raise exception 'approval % is already revoked', old.approval_id using errcode = 'check_violation';
  end if;
  if (new.property_id, new.sanity_document_id, new.sanity_revision, new.facts_verified_by, new.facts_verified_at,
      new.rights_verified_by, new.rights_verified_at, new.approved_by, new.approved_at, new.james_perspective_approved)
     is distinct from
     (old.property_id, old.sanity_document_id, old.sanity_revision, old.facts_verified_by, old.facts_verified_at,
      old.rights_verified_by, old.rights_verified_at, old.approved_by, old.approved_at, old.james_perspective_approved) then
    raise exception 'an approval cannot be edited; revoke it and record a new one' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger guard before update or delete on editorial.curation_approval
  for each row execute function editorial.guard_curation_approval();

-- Waterfront facts with their source. A fact that is not known has no row, or a null value; it is never guessed.
create table core.property_waterfront_fact (
  property_id   text not null references core.property,
  fact_type     text not null check (fact_type in
                  ('frontage','dock_length','lift_capacity','water_depth_mlw','bridge_clearance','water_body','open_water_access','seawall')),
  value_numeric numeric(12,2),
  value_text    text,
  unit          text check (unit in ('ft','lb','in')),
  provenance    text not null check (provenance in ('mls','survey','permit','owner_statement','site_visit')),
  source_ref    text not null,
  verified_by   text,
  verified_at   timestamptz,
  publishable   boolean not null default false,
  updated_at    timestamptz not null default now(),
  primary key (property_id, fact_type),
  check (value_numeric is null or value_text is null),
  check ((value_numeric is null) = (unit is null)),
  check (not publishable or (verified_by is not null and verified_at is not null))
);
create trigger touch before update on core.property_waterfront_fact for each row execute function core.touch_updated_at();

-- What the website may ask: "is this exact revision approved for a home that may be shown now?"
-- One view per market, like the listing views, so a page cannot read the other market's approvals.
do $$
declare m text; s text;
begin
  foreach m in array array['miami','florida-keys'] loop
    s := case m when 'miami' then 'site_miami' else 'site_keys' end;
    execute format($v$
      create view %I.editorial_approval as
      select a.property_id, a.sanity_document_id, a.sanity_revision, a.approved_at, a.james_perspective_approved
      from editorial.curation_approval a
      where a.revoked_at is null
        and exists (select 1 from public_api.listing pl where pl.property_id = a.property_id and pl.market = %L)$v$, s, m);
    execute format($v$
      create view %I.waterfront_fact as
      select f.property_id, f.fact_type, f.value_numeric, f.value_text, f.unit, f.provenance, f.verified_at
      from core.property_waterfront_fact f
      where f.publishable
        and exists (select 1 from public_api.listing pl where pl.property_id = f.property_id and pl.market = %L)$v$, s, m);
  end loop;
end $$;

grant select on site_miami.editorial_approval, site_keys.editorial_approval,
                site_miami.waterfront_fact, site_keys.waterfront_fact to ih_web;
grant usage on schema editorial to ih_studio;
grant select, insert on editorial.curation_approval to ih_studio;
grant update (revoked_at, revoked_by, revoked_reason) on editorial.curation_approval to ih_studio;
grant select, insert, update on core.property_waterfront_fact to ih_studio;

-- The setup check counts migrations; 0005 hard-codes five, so it is restated here for six.
create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 6 then 'PASS' else 'FAIL' end, count(*) || ' of 6 applied' from ops.migration
  union all select 'Islands and regions', case when count(*) = 49 then 'PASS' else 'FAIL' end, count(*) || ' places' from core.place
  union all select 'Approved Miami islands', case when count(*) = 16 then 'PASS' else 'FAIL' end, count(*) || ' of 16'
    from core.load_rule r join core.place p on p.slug = any(r.place_slugs) and p.publication_status = 'Approved' where r.source_code = 'MIAMI'
  union all select 'Limited logins', case when count(*) = 4 then 'PASS' else 'NOT YET' end, count(*) || ' of 4 created'
    from pg_roles where rolname in ('papagno_ingest','papagno_web','papagno_studio','papagno_agent') and rolcanlogin
  union all select 'Florida Keys feed is off', case when not ingest_enabled and not display_enabled then 'PASS' else 'FAIL' end, 'loading ' || case when ingest_enabled then 'on' else 'off' end from core.source_system where source_code = 'FLKEYS'
  union all select 'MLS listings are not shown', case when count(*) = 0 then 'PASS' else 'FAIL' end, count(*) || ' sources showing' from core.source_system where kind = 'mls' and display_enabled
  union all select 'Miami loading', case when ingest_enabled then 'ON' else 'OFF' end,
    (select count(*) from core.listing where source_code = 'MIAMI' and removed_at is null) || ' listings stored' from core.source_system where source_code = 'MIAMI'
$$;
