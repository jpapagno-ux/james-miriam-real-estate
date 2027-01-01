-- Papagno Team: first-time database setup for Neon. Paste the whole file into the SQL Editor and press Run once.
-- It either finishes completely or changes nothing. It contains no password.
do $pt_setup$
begin
if to_regclass('ops.migration') is not null then
  raise exception 'This database is already set up. Nothing was changed.';
end if;
create schema ops;
create table ops.migration (name text primary key, sha256 text not null, applied_at timestamptz not null default now());
execute $pt_file$-- IH-IDX-01A · 0001 · Central property database (Neon Postgres).
-- core      = property facts and the MLS copy. Neon is the source of record.
-- editorial = selection, collections and the weekend list. The writing itself lives in Sanity.
-- public_api = the only schema the website may read.

create schema core;
create schema editorial;
create schema public_api;

create function core.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

-- ---------------------------------------------------------------------------
-- Sources and licensing. Nothing can be stored from a source until it is cleared here.
-- ---------------------------------------------------------------------------
create table core.source_system (
  source_code        text primary key,
  name               text not null,
  kind               text not null check (kind in ('mls','manual','synthetic')),
  platform           text,                       -- 'bridge' | 'spark' | null
  market             text check (market in ('miami','florida-keys')), -- the only search this source may appear in
  dataset_code       text,                       -- never the code itself: 'env:NAME' of the setting that holds it
  display_priority   int  not null default 100,  -- lower wins when one home is in two feeds
  license_status     text not null default 'not_requested'
                       check (license_status in ('not_requested','requested','agreement_signed','approved','suspended','terminated','not_applicable')),
  agreement_ref      text,
  rules_reviewed_on  date,
  rules_reviewed_by  text,
  ingest_enabled     boolean not null default false,
  display_enabled    boolean not null default false,
  curation_cleared    boolean not null default false, -- hand-picked groups may be shown
  coming_soon_allowed boolean not null default false,
  closed_allowed      boolean not null default false, -- closed homes, and then only when selected
  ai_search_allowed   boolean not null default false, -- the assistant may turn a visitor's words into a site search
  ai_use_allowed      boolean not null default false, -- the assistant may read listing facts
  permission_note     text,                           -- who confirmed the permissions above, when, and what is still unseen
  max_age_hours      int not null default 12 check (max_age_hours between 1 and 12),
  attribution_note   text,
  disclaimer         text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint mls_needs_approval_to_ingest check (
    kind <> 'mls' or not ingest_enabled or
    (license_status = 'approved' and agreement_ref is not null and dataset_code is not null)),
  -- Loading may start while the display rules are pending. Showing a home may not.
  constraint mls_needs_rules_and_disclaimer_to_display check (
    kind <> 'mls' or not display_enabled or
    (ingest_enabled and disclaimer is not null and rules_reviewed_on is not null and rules_reviewed_by is not null)),
  constraint mls_needs_market check (kind <> 'mls' or market is not null),
  constraint dataset_is_a_setting_name check (dataset_code ~ '^env:[A-Z_]+$')
);
create trigger touch before update on core.source_system for each row execute function core.touch_updated_at();

create table core.sync_run (
  sync_run_id     bigint generated always as identity primary key,
  source_code     text not null references core.source_system,
  mode            text not null check (mode in ('incremental','full')),
  started_at      timestamptz not null default now(),
  finished_at     timestamptz,
  status          text not null default 'running' check (status in ('running','succeeded','failed')),
  high_water_mark timestamptz,
  rows_seen       int not null default 0,
  rows_written    int not null default 0,
  rows_rejected   int not null default 0,
  rows_removed    int not null default 0,
  rule            jsonb,                         -- the load rule this run used
  error           text,
  check ((status = 'running') = (finished_at is null))
);
create unique index one_running_sync_per_source on core.sync_run (source_code) where status = 'running';
create index sync_run_latest on core.sync_run (source_code, finished_at desc) where status = 'succeeded';

-- Which homes the loader may take from a source. Facts only, never a hand-picked list. The loader cannot
-- change it, and refuses to run until it is approved.
create table core.load_rule (
  source_code     text primary key references core.source_system,
  place_slugs     text[] not null check (cardinality(place_slugs) > 0),
  statuses        text[] not null check (cardinality(statuses) > 0 and statuses <@ array['Active','Active Under Contract','Pending','Coming Soon']),
  property_types  text[] not null check (cardinality(property_types) > 0 and property_types <@ array['Residential','Residential Lease','Residential Income','Land']),
  waterfront_only boolean not null default true,
  min_price       numeric(14,2) check (min_price > 0),
  max_listings    int not null default 250 check (max_listings between 1 and 250),
  approved_by     text,
  approved_on     date,
  check ((approved_by is null) = (approved_on is null)),
  check (approved_by is null or min_price is not null)
);

-- Counts and pass/fail results from each feed check and load. Never a listing.
create table core.feed_report (
  report_id   bigint generated always as identity primary key,
  source_code text not null references core.source_system,
  kind        text not null check (kind in ('count','load')),
  passed      boolean not null,
  report      jsonb not null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Places: region > island > community
-- ---------------------------------------------------------------------------
create table core.place (
  place_id           bigint generated always as identity primary key,
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name               text not null,
  place_type         text not null check (place_type in ('region','island','community')),
  parent_id          bigint references core.place,
  area               text,
  sort_order         int not null default 99999,
  latitude           numeric(9,6) check (latitude between 24 and 31.1),
  longitude          numeric(9,6) check (longitude between -87.7 and -79.8),
  publication_status text not null default 'Draft' check (publication_status in ('Draft','Review','Approved','Archived')),
  airtable_record_id text unique,
  sanity_document_id text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check ((place_type = 'region') = (parent_id is null))
);
create trigger touch before update on core.place for each row execute function core.touch_updated_at();
create index place_parent on core.place (parent_id);

create function core.check_place_parent() returns trigger language plpgsql as $$
declare parent_type text;
begin
  if new.parent_id is null then return new; end if;
  select place_type into parent_type from core.place where place_id = new.parent_id;
  if (new.place_type = 'island' and parent_type <> 'region')
     or (new.place_type = 'community' and parent_type <> 'island') then
    raise exception 'place %: a % cannot sit under a %', new.slug, new.place_type, parent_type;
  end if;
  return new;
end $$;
create trigger parent_type before insert or update on core.place for each row execute function core.check_place_parent();

-- How an incoming listing is matched to an island. Reviewed by James; no match = unassigned, never guessed.
create table core.place_match_rule (
  rule_id     bigint generated always as identity primary key,
  place_id    bigint not null references core.place,
  match_field text not null check (match_field in ('city','subdivision','street','postal_code','mls_area')),
  match_type  text not null default 'exact' check (match_type in ('exact','contains')),
  match_value text not null,
  only_postal text[],                            -- the rule counts only in these postal codes
  priority    int not null default 100,          -- lower wins: an island name beats its city
  unique (match_field, match_value)
);

-- ---------------------------------------------------------------------------
-- Property: the physical home. Keeps one stable ID however many times it is listed.
-- ---------------------------------------------------------------------------
create sequence core.property_number start 1;

create table core.property (
  property_id        text primary key default 'PT-P-' || lpad(nextval('core.property_number')::text, 4, '0')
                       check (property_id ~ '^PT-P-[0-9]{4,}$'),
  address_key        text not null unique,       -- normalised address + unit + postal code
  slug               text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  street_address     text not null,
  unit               text,
  city               text,
  county             text,
  postal_code        text check (postal_code ~ '^[0-9]{5}$'),
  place_id           bigint references core.place,
  parcel_number      text,
  latitude           numeric(9,6),
  longitude          numeric(9,6),
  property_type      text not null default 'Residence'
                       check (property_type in ('Residence','New Construction','New Development','Vacant Lot','Multi-Family')),
  airtable_record_id text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (place_id, slug)
);
create trigger touch before update on core.property for each row execute function core.touch_updated_at();
create index property_place on core.property (place_id);

-- ---------------------------------------------------------------------------
-- Listing: one row per MLS record (or one manual row).
-- ---------------------------------------------------------------------------
create table core.listing (
  listing_pk            bigint generated always as identity primary key,
  source_code           text not null references core.source_system,
  listing_key           text not null,           -- the provider's unique key
  mls_number            text,
  property_id           text not null references core.property,
  standard_status       text not null check (standard_status in
                          ('Active','Active Under Contract','Pending','Coming Soon','Hold','Withdrawn','Canceled','Expired','Closed','Sample')),
  listing_type          text not null default 'For Sale' check (listing_type in ('For Sale','For Rent')), -- For Rent: list_price is the monthly rent
  list_price            numeric(14,2) check (list_price > 0),
  original_list_price   numeric(14,2),
  bedrooms              int check (bedrooms >= 0),
  bathrooms             numeric(4,1) check (bathrooms >= 0),
  living_area_sqft      int check (living_area_sqft > 0),
  lot_acres             numeric(12,4) check (lot_acres >= 0),
  year_built            int check (year_built between 1800 and 2100),
  waterfront            boolean,
  waterfront_ft         numeric(8,1),
  waterfront_features   text[] not null default '{}',
  dock                  boolean,
  boat_lift             text,
  pool                  boolean,
  association_fee       numeric(12,2),
  association_fee_freq  text,
  annual_tax            numeric(12,2),
  public_remarks        text,
  list_office_name      text,
  list_office_phone     text,
  list_office_email     text,
  list_agent_name       text,
  internet_display      boolean not null default false, -- seller's choice; missing = do not show
  address_display       boolean not null default false,
  valuation_display     boolean not null default false,
  comment_display       boolean not null default false,
  source_modified_at    timestamptz not null,
  photos_changed_at     timestamptz,
  content_hash          text not null,
  first_seen_at         timestamptz not null default now(),
  last_seen_at          timestamptz not null default now(),
  removed_at            timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (source_code, listing_key)
);
create trigger touch before update on core.listing for each row execute function core.touch_updated_at();
create index listing_property on core.listing (property_id);
create index listing_live on core.listing (standard_status, list_price) where removed_at is null and internet_display;
create index listing_mls_number on core.listing (mls_number);

create table core.listing_media (
  media_pk       bigint generated always as identity primary key,
  listing_pk     bigint not null references core.listing on delete cascade,
  media_key      text not null,
  url            text,                          -- provider URL, or
  cloudinary_id  text,                          -- owned/cleared photograph
  sort_order     int not null default 999,
  category       text,
  caption        text,
  alt_text       text,
  is_hero        boolean not null default false,
  rights         text not null check (rights in ('Owned','Licensed','IDX / MLS','Listing broker permission')),
  rights_cleared boolean not null default false,
  airtable_record_id text unique,
  unique (listing_pk, media_key),
  check (url is not null or cloudinary_id is not null)
);

create table core.open_house (
  open_house_pk      bigint generated always as identity primary key,
  listing_pk         bigint not null references core.listing on delete cascade,
  open_house_key     text not null,
  starts_at          timestamptz not null,
  ends_at            timestamptz not null,
  status             text not null default 'Active' check (status in ('Active','Canceled','Ended')),
  audience           text not null default 'Public' check (audience in ('Public','Broker','Private')),
  host               text,
  remarks            text,
  source_modified_at timestamptz,
  updated_at         timestamptz not null default now(),
  unique (listing_pk, open_house_key),
  check (ends_at > starts_at and ends_at <= starts_at + interval '24 hours')
);
create trigger touch before update on core.open_house for each row execute function core.touch_updated_at();
create index open_house_when on core.open_house (starts_at) where status = 'Active' and audience = 'Public';

-- Price and status history, written by the database so no loader can skip it.
create table core.listing_event (
  event_id    bigint generated always as identity primary key,
  listing_pk  bigint not null references core.listing on delete cascade,
  event_type  text not null check (event_type in ('listed','price_change','status_change','removed','returned')),
  old_value   text,
  new_value   text,
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default now()
);
create index listing_event_listing on core.listing_event (listing_pk, occurred_at desc);

create function core.guard_listing_source() returns trigger language plpgsql as $$
declare s core.source_system;
begin
  select * into s from core.source_system where source_code = new.source_code;
  if not s.ingest_enabled then
    raise exception 'source % is not cleared for ingestion (license status: %)', new.source_code, s.license_status
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end $$;
create trigger guard_source before insert or update on core.listing for each row execute function core.guard_listing_source();

create function core.record_listing_event() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into core.listing_event (listing_pk, event_type, new_value, occurred_at)
      values (new.listing_pk, 'listed', new.list_price::text, new.source_modified_at);
    return new;
  end if;
  if new.list_price is distinct from old.list_price then
    insert into core.listing_event (listing_pk, event_type, old_value, new_value, occurred_at)
      values (new.listing_pk, 'price_change', old.list_price::text, new.list_price::text, new.source_modified_at);
  end if;
  if new.standard_status is distinct from old.standard_status then
    insert into core.listing_event (listing_pk, event_type, old_value, new_value, occurred_at)
      values (new.listing_pk, 'status_change', old.standard_status, new.standard_status, new.source_modified_at);
  end if;
  if old.removed_at is null and new.removed_at is not null then
    insert into core.listing_event (listing_pk, event_type, occurred_at) values (new.listing_pk, 'removed', new.removed_at);
  elsif old.removed_at is not null and new.removed_at is null then
    insert into core.listing_event (listing_pk, event_type, occurred_at) values (new.listing_pk, 'returned', new.last_seen_at);
  end if;
  return new;
end $$;
create trigger record_event after insert or update on core.listing for each row execute function core.record_listing_event();

-- Market figures by area. Every number carries its source and dates; nothing without them is stored.
create table core.market_figure (
  figure_id    bigint generated always as identity primary key,
  place_id     bigint not null references core.place,
  measure      text not null check (measure in ('median_sale_price','median_list_price','closed_sales','active_listings','months_supply','median_days_to_contract')),
  period_start date not null,
  period_end   date not null,
  value        numeric not null,
  source_name  text not null,
  source_url   text not null check (source_url ~ '^https://'),
  published_on date not null,
  approved_by  text,
  unique (place_id, measure, period_start, period_end, source_name),
  check (period_end >= period_start)
);

-- Remove everything held from one source, for when an agreement ends. Photographs, open houses
-- and history go with the listings; the property keeps its ID only if another source still uses it.
create function core.purge_source(p_source text) returns int language plpgsql as $$
declare n int;
begin
  update core.source_system set display_enabled = false, ai_use_allowed = false, ingest_enabled = false,
    license_status = case when kind = 'mls' then 'terminated' else license_status end
    where source_code = p_source;
  delete from editorial.selection s using core.listing l where s.listing_pk = l.listing_pk and l.source_code = p_source;
  delete from core.listing where source_code = p_source;
  get diagnostics n = row_count;
  delete from core.property p where p.airtable_record_id is null
    and not exists (select 1 from core.listing l where l.property_id = p.property_id);
  return n;
end $$;
$pt_file$;
insert into ops.migration (name, sha256) values ('0001_core.sql', '318164ae42e0eb781376aef8c4b77c0c7f965af9765d5399d9216341300326de');
execute $pt_file$-- IH-IDX-01A · 0002 · Property Selection Studio, collections and The Weekend Edit.
-- Neon holds which home, in what order, on what basis, approved by whom.
-- Sanity holds the words and links back by ID.

create table editorial.collection (
  collection_id      bigint generated always as identity primary key,
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name               text not null,
  selection_method   text not null default 'curated' check (selection_method in ('objective_rule','curated')),
  criteria           jsonb,          -- required for objective_rule, e.g. {"waterfront": true, "min_price": 2000000}
  publication_status text not null default 'Draft' check (publication_status in ('Draft','Review','Approved','Archived')),
  sort_order         int not null default 100,
  airtable_record_id text unique,
  sanity_document_id text unique,
  updated_at         timestamptz not null default now(),
  check (selection_method <> 'objective_rule' or criteria is not null)
);
create trigger touch before update on editorial.collection for each row execute function core.touch_updated_at();

create table editorial.selection (
  selection_id       bigint generated always as identity primary key,
  listing_pk         bigint not null references core.listing on delete cascade,
  stage              text not null default 'candidate'
                       check (stage in ('candidate','shortlisted','approved','published','retired')),
  basis              text check (basis in ('own_listing','broker_permission','mls_cleared_curation')),
  permission_ref     text,           -- where the listing broker's written permission is filed
  is_favorite        boolean not null default false,
  featured_rank      int,
  approved_by        text,
  approved_at        timestamptz,
  sanity_document_id text unique,    -- "James's Perspective", "Why this home made the list"
  updated_by         text not null default current_user,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (listing_pk),
  check (basis <> 'broker_permission' or permission_ref is not null),
  check (stage not in ('approved','published') or (approved_by is not null and approved_at is not null and basis is not null))
);
create trigger touch before update on editorial.selection for each row execute function core.touch_updated_at();

create table editorial.collection_item (
  collection_id bigint not null references editorial.collection on delete cascade,
  selection_id  bigint not null references editorial.selection on delete cascade,
  sort_order    int not null default 100,
  primary key (collection_id, selection_id)
);

create table editorial.selection_event (
  event_id     bigint generated always as identity primary key,
  selection_id bigint not null,      -- no foreign key: the record outlives the selection
  listing_pk   bigint not null,
  action       text not null,
  old_stage    text,
  new_stage    text,
  actor        text not null,
  occurred_at  timestamptz not null default now()
);

create function editorial.guard_selection() returns trigger language plpgsql as $$
declare cleared boolean;
begin
  if tg_op = 'UPDATE' and new.stage is distinct from old.stage and not (
       (old.stage, new.stage) in (('candidate','shortlisted'),('candidate','retired'),('shortlisted','candidate'),
         ('shortlisted','approved'),('shortlisted','retired'),('approved','published'),('approved','shortlisted'),
         ('approved','retired'),('published','approved'),('published','retired'),('retired','candidate'))) then
    raise exception 'selection cannot move from % to %', old.stage, new.stage;
  end if;
  if tg_op = 'INSERT' and new.stage not in ('candidate','shortlisted') then
    raise exception 'a new selection starts as candidate or shortlisted';
  end if;
  if new.stage = 'published' and new.basis = 'mls_cleared_curation' then
    select s.curation_cleared into cleared from core.listing l join core.source_system s using (source_code)
      where l.listing_pk = new.listing_pk;
    if not cleared then
      raise exception 'the MLS has not confirmed that hand-picked groups may be shown; use broker permission or an objective rule';
    end if;
  end if;
  return new;
end $$;
create trigger guard before insert or update on editorial.selection for each row execute function editorial.guard_selection();

create function editorial.log_selection() returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_op = 'DELETE' then
    insert into editorial.selection_event (selection_id, listing_pk, action, old_stage, actor)
      values (old.selection_id, old.listing_pk, 'deleted', old.stage, session_user);
    return old;
  end if;
  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    insert into editorial.selection_event (selection_id, listing_pk, action, old_stage, new_stage, actor)
      values (new.selection_id, new.listing_pk, lower(tg_op), case when tg_op = 'UPDATE' then old.stage end, new.stage, new.updated_by);
  end if;
  return new;
end $$;
create trigger log after insert or update or delete on editorial.selection for each row execute function editorial.log_selection();

-- The Weekend Edit: one edition per weekend, Friday to Sunday, Eastern time.
create table editorial.weekend_edition (
  edition_id         bigint generated always as identity primary key,
  friday             date not null unique check (extract(isodow from friday) = 5),
  status             text not null default 'Draft' check (status in ('Draft','Approved','Archived')),
  approved_by        text,
  approved_at        timestamptz,
  sanity_document_id text unique,    -- headline, introduction and notes
  created_at         timestamptz not null default now(),
  check (status <> 'Approved' or (approved_by is not null and approved_at is not null))
);
create table editorial.weekend_item (
  edition_id    bigint not null references editorial.weekend_edition on delete cascade,
  open_house_pk bigint not null references core.open_house on delete cascade,
  included      boolean not null default true,
  sort_order    int not null default 100,
  primary key (edition_id, open_house_pk)
);

-- Build or refresh a draft from the live open-house data. James's include/exclude choices survive a
-- refresh, and an approved edition is never added to without a new approval.
create function editorial.build_weekend_edition(p_friday date) returns bigint language plpgsql as $$
declare e editorial.weekend_edition;
begin
  insert into editorial.weekend_edition (friday) values (p_friday) on conflict (friday) do nothing;
  select * into e from editorial.weekend_edition where friday = p_friday for update;
  if e.status <> 'Draft' then return e.edition_id; end if;
  insert into editorial.weekend_item (edition_id, open_house_pk)
    select e.edition_id, oh.open_house_pk
    from public_api.open_house oh
    where oh.starts_at >= (p_friday::timestamp at time zone 'America/New_York')
      and oh.starts_at <  ((p_friday + 3)::timestamp at time zone 'America/New_York')
  on conflict do nothing;
  return e.edition_id;
end $$;
$pt_file$;
insert into ops.migration (name, sha256) values ('0002_editorial.sql', '6be0593e1cda26900e5ec025156f18259856f846602151a8fb64740e3f8a9fa6');
execute $pt_file$-- IH-IDX-01A · 0003 · What the website and the conversation agent may read.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0003_public_views.sql', '34a164060f1bbe11282312a02490a453f187c10f8b622394018b22e048227481');
execute $pt_file$-- IH-IDX-01A · 0004 · Least-access roles. These cannot log in and hold no password.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0004_roles.sql', '96ef9e5df7f85c132a71b2e99479e068b5db654ce870441b248b9eb1b54fa9de');
execute $pt_file$-- IH-IDX-01B · 0005 · One-line commands for the database owner. No login below can run them.
create schema if not exists ops;

-- Creates or renews the four limited logins. The passwords are made here, inside the owner's own session, and
-- shown once in the result. Running it again replaces every password. Nothing readable is kept in the database.
create function ops.create_logins(p_host text) returns table (setting_name text, setting_value text)
language plpgsql set search_path = pg_catalog as $$
declare
  host text := substring(trim(p_host) from '^ep-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.neon\.tech$');
  direct text; pooled text; secret text; r record;
begin
  if host is null then
    raise exception 'Paste only the host, which starts with ep- and ends with neon.tech. Do not paste a full connection string.';
  end if;
  direct := regexp_replace(host, '^(ep-[a-z0-9-]+?)(-pooler)?\.', '\1.');
  pooled := regexp_replace(direct, '^([^.]+)\.', '\1-pooler.');
  for r in select * from (values ('papagno_ingest','ih_ingest','DATABASE_URL_INGEST', false),
                                 ('papagno_web','ih_web','DATABASE_URL_WEB', true),
                                 ('papagno_studio','ih_studio','DATABASE_URL_STUDIO', true),
                                 ('papagno_agent','ih_agent','DATABASE_URL_AGENT', true)) v(login, role, setting, use_pool) loop
    secret := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    if exists (select 1 from pg_roles where rolname = r.login) then
      execute format('alter role %I with login password %L', r.login, secret);
    else
      execute format('create role %I with login password %L in role %I', r.login, secret, r.role);
    end if;
    if r.role in ('ih_web','ih_agent') then
      execute format('alter role %I set default_transaction_read_only = on', r.login);
      execute format('alter role %I set statement_timeout = %L', r.login, '15s');
    end if;
    setting_name := r.setting;
    setting_value := format('postgresql://%s:%s@%s/%s?sslmode=verify-full', r.login, secret,
      case when r.use_pool then pooled else direct end, current_database());
    return next;
  end loop;
end $$;

-- Approves the Miami rule at a price floor and switches loading on. Showing listings stays off.
create function ops.start_miami_load(p_min_price numeric, p_approved_by text default 'James Papagno') returns text
language plpgsql set search_path = pg_catalog as $$
begin
  update core.load_rule set min_price = p_min_price, approved_by = p_approved_by, approved_on = current_date where source_code = 'MIAMI';
  update core.source_system set ingest_enabled = true where source_code = 'MIAMI';
  return format('Miami loading is ON: waterfront homes and land from $%s, at most %s listings. Display is %s.', trim(to_char(p_min_price, 'FM999,999,999,999')),
    (select max_listings from core.load_rule where source_code = 'MIAMI'),
    (select case when display_enabled then 'ON' else 'OFF' end from core.source_system where source_code = 'MIAMI'));
end $$;

create function ops.stop_miami_load() returns text language plpgsql set search_path = pg_catalog as $$
begin
  update core.source_system set display_enabled = false, ingest_enabled = false where source_code = 'MIAMI';
  return 'Miami loading is OFF. Stored listings are kept but not shown.';
end $$;

-- Pass/fail summary. Counts only.
create function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 5 then 'PASS' else 'FAIL' end, count(*) || ' of 5 applied' from ops.migration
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

revoke execute on all functions in schema ops from public;
$pt_file$;
insert into ops.migration (name, sha256) values ('0005_operations.sql', 'd729a4473675628589c8c1140ec4bdc092aaa5c4169bb6cd6494374ddbe4831b');
execute $pt_file$-- IH-D02B · 0006 · Editorial approval record and verified waterfront facts. Additive only.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0006_curation_approval.sql', '5bf4ef9b68307a6c5f133a0bd69a1d423c870abe99a1d3ca763a74331080dae7');
execute $pt_file$-- IH-IDX-01C · 0007 · Selection Studio support. Additive only.
-- 1. The website can tell a home James has approved (published selection) from the rest of the feed.
-- 2. One owner command switches Miami display on once the MLS disclaimer and rules are on file.
-- 3. The setup check counts seven migrations and reports display as a state, not a failure.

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
  (sel.selection_id is not null) as is_selected
from core.displayable_listing l
join core.property p using (property_id)
join core.place pl on pl.place_id = p.place_id
join core.place isl on isl.place_id = case when pl.place_type = 'community' then pl.parent_id else pl.place_id end
join core.place reg on reg.place_id = isl.parent_id
left join core.published_selection sel on sel.listing_pk = l.listing_pk
where pl.publication_status = 'Approved' and isl.publication_status = 'Approved' and reg.publication_status = 'Approved'
  -- a home reported by one MLS never appears in the other market's search
  and (l.source_market is null or l.source_market = core.market_of_region(reg.slug));

-- The market views were expanded from "select *" when created; refresh them so they carry is_selected too.
create or replace view site_miami.listing as select * from public_api.listing where market = 'miami';
create or replace view site_keys.listing as select * from public_api.listing where market = 'florida-keys';

-- Switches Miami display on with the MLS's own disclaimer wording. Refuses without it.
create function ops.enable_miami_display(p_disclaimer text, p_attribution text default null, p_reviewed_by text default 'James Papagno')
returns text language plpgsql set search_path = pg_catalog as $$
begin
  if coalesce(trim(p_disclaimer), '') = '' then
    raise exception 'Paste the MLS disclaimer wording exactly as the MLS requires it.';
  end if;
  update core.source_system
     set disclaimer = trim(p_disclaimer), attribution_note = nullif(trim(coalesce(p_attribution, '')), ''),
         rules_reviewed_on = current_date, rules_reviewed_by = p_reviewed_by, display_enabled = true
   where source_code = 'MIAMI';
  return 'Miami display is ON. Homes appear on the site only as the website rules allow (see LISTINGS_MODE).';
end $$;

create function ops.disable_miami_display() returns text language plpgsql set search_path = pg_catalog as $$
begin
  update core.source_system set display_enabled = false where source_code = 'MIAMI';
  return 'Miami display is OFF. Stored listings and James''s choices are kept.';
end $$;

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 7 then 'PASS' else 'FAIL' end, count(*) || ' of 7 applied' from ops.migration
  union all select 'Islands and regions', case when count(*) = 49 then 'PASS' else 'FAIL' end, count(*) || ' places' from core.place
  union all select 'Approved Miami islands', case when count(*) = 16 then 'PASS' else 'FAIL' end, count(*) || ' of 16'
    from core.load_rule r join core.place p on p.slug = any(r.place_slugs) and p.publication_status = 'Approved' where r.source_code = 'MIAMI'
  union all select 'Limited logins', case when count(*) = 4 then 'PASS' else 'NOT YET' end, count(*) || ' of 4 created'
    from pg_roles where rolname in ('papagno_ingest','papagno_web','papagno_studio','papagno_agent') and rolcanlogin
  union all select 'Florida Keys feed is off', case when not ingest_enabled and not display_enabled then 'PASS' else 'FAIL' end, 'loading ' || case when ingest_enabled then 'on' else 'off' end from core.source_system where source_code = 'FLKEYS'
  union all select 'Miami loading', case when ingest_enabled then 'ON' else 'OFF' end,
    (select count(*) from core.listing where source_code = 'MIAMI' and removed_at is null) || ' listings stored' from core.source_system where source_code = 'MIAMI'
  union all select 'Miami display', case when display_enabled then 'ON' else 'OFF' end,
    case when disclaimer is null then 'no disclaimer on file' else 'disclaimer on file' end from core.source_system where source_code = 'MIAMI'
  union all select 'Selections approved', 'INFO', count(*) || ' published' from editorial.selection where stage = 'published'
$$;

revoke execute on all functions in schema ops from public;
$pt_file$;
insert into ops.migration (name, sha256) values ('0007_studio_selection.sql', '1b4de910e446d746af9cfbefc2d11c0577a6946d2c3d658ef382348fc9669dd2');
execute $pt_file$-- IH-IDX-01D · 0008 · Lift the 250-listing test cap. Additive only.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0008_load_limit.sql', '1f2c7496ebb43f32236196ae5622fda1fbc9b9e1598da352ecefc92380db7298');
execute $pt_file$-- IH-UX-06 · 0009 · James & Miriam's one-line tagline for a featured home. Additive only.
-- Written by James in the Selection Studio (owner-authored, never generated). Shown in the homepage picks.
alter table editorial.selection add column if not exists tagline text check (tagline is null or char_length(tagline) <= 120);

-- core.published_selection was expanded from "select sel.*" when created; refresh it so it carries the tagline.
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
  sel.tagline
from core.displayable_listing l
join core.property p using (property_id)
join core.place pl on pl.place_id = p.place_id
join core.place isl on isl.place_id = case when pl.place_type = 'community' then pl.parent_id else pl.place_id end
join core.place reg on reg.place_id = isl.parent_id
left join core.published_selection sel on sel.listing_pk = l.listing_pk
where pl.publication_status = 'Approved' and isl.publication_status = 'Approved' and reg.publication_status = 'Approved'
  -- a home reported by one MLS never appears in the other market's search
  and (l.source_market is null or l.source_market = core.market_of_region(reg.slug));

-- Refresh the market views so they carry the tagline too.
create or replace view site_miami.listing as select * from public_api.listing where market = 'miami';
create or replace view site_keys.listing as select * from public_api.listing where market = 'florida-keys';

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 9 then 'PASS' else 'FAIL' end, count(*) || ' of 9 applied' from ops.migration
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0009_selection_tagline.sql', '057aeca8abbb5fb186686a6f9fa38e01b8025abab01f23ce43b3e3e0bddf5d66');
execute $pt_file$-- IH-UX-10 · 0010 · Photo quality for each home, so James features homes that photograph well. Additive only.
-- Filled by the hourly photo job (labels only; the photographs themselves are never stored or altered).
alter table core.listing add column if not exists photo_score smallint check (photo_score between 1 and 5);
alter table core.listing add column if not exists photo_issues text[] not null default '{}';

create or replace function ops.check_setup() returns table (item text, result text, detail text)
language sql stable set search_path = pg_catalog as $$
  select 'Migrations', case when count(*) = 10 then 'PASS' else 'FAIL' end, count(*) || ' of 10 applied' from ops.migration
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0010_photo_quality.sql', '7f1d32083f23d02fd1e0a9e34b6bbee732e0b3362b06c93de0717317ce1af5eb');
execute $pt_file$-- IH-UX-13 · 0011 · James & Miriam's "Three reasons to own it" and "Our notes" for a home. Additive only.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0011_reasons_notes.sql', '7552a48477e614fdc794dab57edc768668b681cbcc9fb498ecf61d1906150d34');
execute $pt_file$-- JPMP-IDX-01 · 0012 · Papagno Team local rule. Runs once on a new, empty database.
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
$pt_file$;
insert into ops.migration (name, sha256) values ('0012_papagno_local.sql', '78f2614302e7fd18042d4463a7ee5d0dcd542ef32083837bf4611259dabfad91');
end
$pt_setup$;
