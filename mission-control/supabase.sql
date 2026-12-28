-- Apply as the project owner. Keep planets_at_home out of PostgREST's exposed
-- schemas. After installation, run this separately in a private owner session:
--   select planets_at_home.issue_token();
-- Store its one-time output only in the mission server's secret manager. Calling
-- it again rotates the token. Reapplying this migration does not rotate it.
begin;

-- Refuse unrelated schemas or RPCs instead of adopting them.
do $$
begin
  if to_regnamespace('planets_at_home') is null then
    if to_regprocedure('public.pah_mission_read_v1()') is not null or
       to_regprocedure('public.pah_mission_replace_v1(bigint,jsonb)') is not null then
      raise exception 'Mission RPC name already in use';
    end if;
    create schema planets_at_home;
    comment on schema planets_at_home is 'Planets@Home mission ledger v1';
  elsif not exists (
    select from pg_namespace n where n.nspname = 'planets_at_home'
      and n.nspowner = current_user::regrole
      and obj_description(n.oid, 'pg_namespace') = 'Planets@Home mission ledger v1'
  ) then
    raise exception 'Mission schema name already in use or different owner';
  end if;
end;
$$;

revoke all on schema planets_at_home from public, anon, authenticated, service_role;

create table if not exists planets_at_home.ledger (
  singleton boolean primary key default true check (singleton),
  version bigint not null default 0 check (version >= 0),
  token_digest bytea
);
insert into planets_at_home.ledger (singleton) values (true) on conflict do nothing;

-- All times are Unix milliseconds. Keep source IDs as strings, including in
-- the JSON responses. Only the structured scientific report needs JSONB.
create table if not exists planets_at_home.missions (
  id uuid primary key,
  signature text unique not null check (signature ~ '^[0-9a-f]{64}$'),
  client text not null check (client ~ '^[0-9a-f]{64}$'),
  source text not null check (source ~ '^[1-9][0-9]{0,18}$'),
  purpose text not null check (purpose in ('first','followup')),
  started bigint not null,
  expires bigint not null check (expires > started),
  released bigint,
  submitted bigint,
  report jsonb,
  check ((submitted is null) = (report is null)),
  check (submitted is null or (released is null and submitted < expires
         and jsonb_typeof(report) = 'object'
         and (report->>'source_id') is not distinct from source))
);
create unique index if not exists one_return_per_pass
  on planets_at_home.missions (source, purpose) where submitted is not null;
alter table planets_at_home.ledger enable row level security;
alter table planets_at_home.missions enable row level security;

-- Strip absent top-level keys only. A no-signal report needs its explicit
-- null period, score, duration and epoch to survive a round trip.
create or replace view planets_at_home.snapshot as
  select m.id, m.submitted, m.released, m.expires,
    jsonb_strip_nulls(to_jsonb(m) - 'report') ||
      case when m.report is null then '{}'::jsonb
           else jsonb_build_object('report', m.report) end as entry
  from planets_at_home.missions m;

create or replace function planets_at_home.issue_token()
returns text language plpgsql set search_path = pg_catalog as $$
declare
  token text := encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text ||
                                        gen_random_uuid()::text, 'UTF8')), 'hex');
begin
  update planets_at_home.ledger set token_digest = sha256(convert_to(token, 'UTF8'))
    where singleton;
  return token;
end;
$$;

create or replace function planets_at_home.authorize_request()
returns void language plpgsql stable set search_path = pg_catalog as $$
declare
  token text := current_setting('request.headers', true)::jsonb ->> 'x-planets-token';
begin
  if token is null or token !~ '^[0-9a-f]{64}$' or not exists (
    select from planets_at_home.ledger
    where singleton and token_digest = sha256(convert_to(token, 'UTF8'))
  ) then
    raise insufficient_privilege using message = 'Mission authorization required';
  end if;
end;
$$;

create or replace function public.pah_mission_read_v1()
returns jsonb language plpgsql stable security definer set search_path = pg_catalog as $$
begin
  perform planets_at_home.authorize_request();
  -- Read the counter and rows in the same statement snapshot. A single JSON
  -- return value avoids the API's default row limit.
  return (
    select jsonb_build_object('version', version, 'rows',
      (select coalesce(jsonb_agg(entry order by (entry->>'started')::bigint, id), '[]'::jsonb)
       from planets_at_home.snapshot))
    from planets_at_home.ledger where singleton
  );
end;
$$;

create or replace function public.pah_mission_replace_v1(expected_version bigint, items jsonb)
returns boolean language plpgsql security definer set search_path = pg_catalog as $$
begin
  perform planets_at_home.authorize_request();
  if expected_version is null or jsonb_typeof(items) is distinct from 'array' then
    raise exception 'Invalid mission update';
  end if;
  -- The counter row is also the writer lock. Any exception below rolls back
  -- the counter and the updated assignments together.
  update planets_at_home.ledger set version = version + 1
    where singleton and version = expected_version;
  if not found then return false; end if;

  -- An existing checkout can only gain a release or a submitted report.
  -- Never drop or alter receipts. Only expired tombstones can disappear.
  if exists (
    select from planets_at_home.snapshot s
    left join jsonb_array_elements(items) i(entry) on (i.entry->>'id')::uuid = s.id
    where case
      when i.entry is null then s.submitted is not null
        or s.expires + 86400000 > extract(epoch from clock_timestamp()) * 1000
      when s.submitted is not null or s.released is not null then s.entry <> i.entry
      else s.entry <> (i.entry - array['submitted','released','report'])
    end
  ) then
    raise exception 'Invalid mission transition';
  end if;

  delete from planets_at_home.missions m where m.submitted is null
    and not exists (select from jsonb_array_elements(items) i(entry)
                    where (i.entry->>'id')::uuid = m.id);
  -- Avoid taking a row lock on every historical receipt during each claim.
  insert into planets_at_home.missions as m
    select i.* from jsonb_populate_recordset(null::planets_at_home.missions, items) i
    left join planets_at_home.missions existing on existing.id = i.id
    where existing.id is null or (existing.submitted is null and existing.released is null
      and (i.submitted is not null or i.released is not null))
    on conflict (id) do update set
      released = excluded.released, submitted = excluded.submitted, report = excluded.report
    where m.submitted is null and m.released is null
      and (excluded.released is not null or excluded.submitted is not null);
  return true;
end;
$$;

revoke all on all tables in schema planets_at_home from public, anon, authenticated, service_role;
revoke all on all functions in schema planets_at_home from public, anon, authenticated, service_role;
revoke all on function public.pah_mission_read_v1(),
  public.pah_mission_replace_v1(bigint,jsonb) from public, anon, authenticated, service_role;
-- A publishable key reaches PostgREST as anon. This is permission to attempt
-- the authenticated RPCs only. The publishable key alone cannot read or write.
grant execute on function public.pah_mission_read_v1(),
  public.pah_mission_replace_v1(bigint,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
