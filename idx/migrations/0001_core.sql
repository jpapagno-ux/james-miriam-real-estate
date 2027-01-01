-- IH-IDX-01A · 0001 · Central property database (Neon Postgres).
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
