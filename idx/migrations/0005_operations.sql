-- IH-IDX-01B · 0005 · One-line commands for the database owner. No login below can run them.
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
