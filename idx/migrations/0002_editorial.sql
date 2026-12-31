-- IH-IDX-01A · 0002 · Property Selection Studio, collections and The Weekend Edit.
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
