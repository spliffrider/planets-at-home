-- Apply once the mission ledger (supabase.sql) exists. This migration is
-- independent of catalogue ingestion and can be reapplied without a reseed.
begin;

create table if not exists planets_at_home.research (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  submitted timestamptz not null default clock_timestamp(),
  report jsonb not null check (jsonb_typeof(report) = 'object'),
  receipt uuid generated always as ((report->>'receipt')::uuid) stored not null
    references planets_at_home.missions(id) on delete restrict
);
create index if not exists research_submitted on planets_at_home.research(submitted);
create index if not exists research_receipt on planets_at_home.research(receipt);
alter table planets_at_home.research enable row level security;
revoke all on table planets_at_home.research from public, anon, authenticated, service_role;

create or replace function planets_at_home.research_receipt_v1(r planets_at_home.research)
returns jsonb language sql stable strict set search_path=pg_catalog as $$
  select jsonb_build_object('id', r.id, 'report', r.report, 'submitted',
    to_char(r.submitted at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
$$;
revoke all on function planets_at_home.research_receipt_v1(planets_at_home.research)
  from public, anon, authenticated, service_role;

create or replace function public.pah_research_write_v1(payload jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  fingerprint text := payload->>'id';
  data jsonb := payload->'report';
  item jsonb;
  held_out boolean;
  sectors text[] := '{}';
  parent_id uuid;
  parent_source text;
  saved planets_at_home.research;
  cutoff timestamptz;
begin
  perform planets_at_home.authorize_request();
  -- The server computes the fingerprint and validates science and credit.
  -- Store only the defined public report, never a raw request or observations.
  if jsonb_typeof(payload) is distinct from 'object'
    or jsonb_typeof(payload->'id') is distinct from 'string' or fingerprint !~ '^[0-9a-f]{64}$'
    or jsonb_typeof(data) is distinct from 'object' then return '{"error":400}'; end if;
  if payload - array['id','report'] <> '{}'
    or data - array['receipt','source_id','tic','method','period_days','epoch_btjd',
                    'duration_days','training','checks','credit'] <> '{}'
    or (data->>'method') is distinct from 'tess-window-v1'
    or (data->>'receipt') is null
    or (data->>'receipt') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    or jsonb_typeof(data->'source_id') is distinct from 'string'
    or (data->>'source_id') !~ '^[1-9][0-9]{0,18}$'
    or jsonb_typeof(data->'tic') is distinct from 'string' or (data->>'tic') !~ '^[1-9][0-9]{0,11}$'
    or jsonb_typeof(data->'period_days') is distinct from 'number'
    or jsonb_typeof(data->'epoch_btjd') is distinct from 'number'
    or jsonb_typeof(data->'duration_days') is distinct from 'number'
    or jsonb_typeof(data->'training') is distinct from 'array'
    or jsonb_typeof(data->'checks') is distinct from 'array'
    or (data ? 'credit' and (jsonb_typeof(data->'credit') is distinct from 'string'
      or (data->>'credit') !~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$')) then return '{"error":400}'; end if;
  if (data->>'period_days')::numeric not between 0.2 and 1000
    or (data->>'epoch_btjd')::numeric <= 0 or (data->>'epoch_btjd')::numeric >= 100000
    or (data->>'duration_days')::numeric <= 0 or (data->>'duration_days')::numeric > 1
    or (data->>'duration_days')::numeric * 4 >= (data->>'period_days')::numeric
    or jsonb_array_length(data->'training') not between 1 and 8
    or jsonb_array_length(data->'checks') not between 1 and 8 then return '{"error":400}'; end if;

  for item, held_out in
    select value, false from jsonb_array_elements(data->'training')
    union all select value, true from jsonb_array_elements(data->'checks')
  loop
    if jsonb_typeof(item->'sector') is distinct from 'number' or (item->>'sector') !~ '^[1-9][0-9]{0,2}$'
      or (item->>'sector') = any(sectors)
      or jsonb_typeof(item->'sha256') is distinct from 'string' or (item->>'sha256') !~ '^[0-9a-f]{64}$'
      then return '{"error":400}'; end if;
    sectors := array_append(sectors, item->>'sector');
    if held_out then
      if jsonb_typeof(item->'covered') is distinct from 'number' or (item->>'covered') !~ '^(0|[1-9][0-9]{0,2}|1000)$'
        or jsonb_typeof(item->'dips') is distinct from 'number' or (item->>'dips') !~ '^[0-9]{1,4}$'
        or item->'dips' > item->'covered'
        or jsonb_typeof(item->'median_ppt') is distinct from
          (case when item->>'covered' = '0' then 'null' else 'number' end)
        then return '{"error":400}'; end if;
      item := item - array['covered','dips','median_ppt'];
    end if;
    if item - array['sector','sha256'] <> '{}' then return '{"error":400}'; end if;
  end loop;

  -- Serialize only research writers. Replays always get the original timestamp,
  -- even when the rate limit would prevent a fresh submission.
  lock table planets_at_home.research in share row exclusive mode;
  select * into saved from planets_at_home.research where id=fingerprint;
  if found then
    if saved.report <> data then return '{"error":409}'; end if;
    return planets_at_home.research_receipt_v1(saved);
  end if;
  parent_id := (data->>'receipt')::uuid;
  select source into parent_source from planets_at_home.missions
    where id=parent_id and submitted is not null for share;
  if not found then return '{"error":404}'; end if;
  if parent_source <> data->>'source_id' then return '{"error":409}'; end if;
  cutoff := clock_timestamp() - interval '5 minutes';
  if (select count(*) >= 30 or count(*) filter (where receipt=parent_id) >= 5
      from planets_at_home.research where submitted > cutoff) then return '{"error":429}'; end if;
  insert into planets_at_home.research(id, report) values (fingerprint, data) returning * into saved;
  return planets_at_home.research_receipt_v1(saved);
end $$;

create or replace function public.pah_research_read_v1(ids jsonb)
returns jsonb language plpgsql stable security definer set search_path=pg_catalog as $$
begin
  perform planets_at_home.authorize_request();
  if jsonb_typeof(ids) is distinct from 'array' then return '{"error":400}'; end if;
  if jsonb_array_length(ids) > 100 or exists (
    select from jsonb_array_elements(ids) where jsonb_typeof(value) <> 'string'
      or (value #>> '{}') !~ '^[0-9a-f]{64}$'
  ) then return '{"error":400}'; end if;
  return (
    select jsonb_build_object('rows', coalesce(
      jsonb_agg(planets_at_home.research_receipt_v1(r) order by requested.position), '[]'::jsonb))
    from (select value, min(idx) as position
          from jsonb_array_elements_text(ids) with ordinality as i(value,idx) group by value) requested
    join planets_at_home.research r on r.id = requested.value
  );
end $$;

revoke all on function public.pah_research_write_v1(jsonb), public.pah_research_read_v1(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.pah_research_write_v1(jsonb), public.pah_research_read_v1(jsonb) to anon;
notify pgrst, 'reload schema';
commit;
