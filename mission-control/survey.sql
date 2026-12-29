-- Run via node scripts/migrate.mjs. The generator inserts the original catalogue
-- and combines the survey and read functions in one transaction.
create table if not exists planets_at_home.tiles (
  cell integer primary key check(cell between 0 and 3071),
  cursor_id text,
  queried_at timestamptz,
  exhausted boolean not null default false,
  pages integer not null default 0,
  seen integer not null default 0,
  failures integer not null default 0,
  retry_at timestamptz
);
insert into planets_at_home.tiles(cell)
  select generate_series(0,3071) on conflict do nothing;

create table if not exists planets_at_home.targets (
  source text primary key check (source ~ '^[1-9][0-9]{0,18}$'),
  cell integer generated always as ((source::bigint >> 51)::integer) stored
    references planets_at_home.tiles(cell),
  ra double precision not null check (ra >= 0 and ra < 360),
  dec double precision not null check (dec between -90 and 90),
  pilot boolean not null default false,
  added_at timestamptz not null default now(),
  rank_in_cell integer not null default 1,
  lottery double precision not null default random(),
  done boolean not null default false
);
create index if not exists targets_waiting on planets_at_home.targets(rank_in_cell, lottery) where not done;
create index if not exists targets_cell on planets_at_home.targets(cell);
create index if not exists targets_time on planets_at_home.targets(added_at);
create index if not exists missions_source on planets_at_home.missions(source);
create index if not exists missions_client on planets_at_home.missions(client,started);
create index if not exists missions_started on planets_at_home.missions(started);
create index if not exists missions_out on planets_at_home.missions(expires)
  where submitted is null and released is null;
create index if not exists missions_flag on planets_at_home.missions(submitted)
  where purpose='first' and report->'result'->>'verdict'='Repeat for review';

-- At most one archive page is in flight. Its one-use ticket never goes to a volunteer.
create table if not exists planets_at_home.ingestion (
  singleton boolean primary key default true check(singleton),
  ticket uuid,
  cell integer references planets_at_home.tiles(cell),
  page_size integer check(page_size between 1 and 256),
  until_time timestamptz, taken boolean not null default false,
  last_attempt timestamptz, last_outcome text, last_count integer,
  request_id bigint, consecutive_failures int not null default 0, cooldown timestamptz
);
alter table planets_at_home.ingestion
  add column if not exists archive_job text,
  add column if not exists job_waits integer not null default 0;
insert into planets_at_home.ingestion(singleton) values(true) on conflict do nothing;
-- Apply the longer quiet period to a recent failure during the upgrade too.
update planets_at_home.ingestion set cooldown=greatest(cooldown,last_attempt+interval '1 hour')
  where last_outcome='failed' and last_attempt>now()-interval '1 hour';
alter table planets_at_home.tiles enable row level security;
alter table planets_at_home.targets enable row level security;
alter table planets_at_home.ingestion enable row level security;

-- INSERT_ORIGINAL_TARGETS
do $$
begin
  if (select count(*) from planets_at_home.targets where pilot) <> 1139
    or exists(select from planets_at_home.missions m
              where not exists(select from planets_at_home.targets t where t.source=m.source)) then
    raise exception 'Missing original targets';
  end if;
end $$;

-- Keep the partial index of waiting targets current even across the deployment.
create or replace function planets_at_home.mark_done_v2()
returns trigger language plpgsql set search_path=pg_catalog as $$
begin
  update planets_at_home.targets set done=true where source=new.source;
  return new;
end $$;
create or replace trigger pah_search_completed after insert or update of submitted on planets_at_home.missions
  for each row when (new.submitted is not null and new.purpose='first')
  execute function planets_at_home.mark_done_v2();
update planets_at_home.targets t set done=true
  where not done and exists(select from planets_at_home.missions m
    where m.source=t.source and m.purpose='first' and m.submitted is not null);

-- Only the server can call this function. The server validates the report and sends
-- digests of the claim and installation IDs. Return just the one affected record.
create or replace function public.pah_survey_write_v2(payload jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  op text := payload->>'action';
  sig text := payload->>'signature';
  device text := payload->>'client';
  data jsonb := payload->'report';
  ms bigint;
  m planets_at_home.missions;
  chosen text;
  kind text := 'first';
begin
  perform planets_at_home.authorize_request();
  if sig is null or sig !~ '^[a-f0-9]{64}$' or op is null or op not in ('claim','submit','release') then
    return '{"error":400}';
  end if;
  -- Serialize the short assignment decision with other writers. No network
  -- calls happen under this lock. Supersede any legacy in-flight snapshot.
  update planets_at_home.ledger set version=version+1 where singleton;
  ms := floor(extract(epoch from clock_timestamp())*1000)::bigint;
  select * into m from planets_at_home.missions where signature=sig;
  if op='claim' then
    if device is null or device !~ '^[a-f0-9]{64}$' then return '{"error":400}'; end if;
    if m.id is not null then
      if m.client<>device then return '{"error":409}'; end if;
      if m.submitted is null and (m.released is not null or m.expires<=ms) then return '{"error":410}'; end if;
    else
      if exists(select from planets_at_home.missions where client=device and submitted is null
                and released is null and expires>ms) then return '{"error":409}'; end if;
      if (select count(*) from planets_at_home.missions where submitted is null and released is null and expires>ms)>=150
        or (select count(*) from planets_at_home.missions where started>ms-60000)>=10
        or (select count(*) from planets_at_home.missions where started>ms-300000)>=30
        or (select count(*) from planets_at_home.missions where client=device and started>ms-300000)>=5 then
        return '{"error":429}';
      end if;
      -- A deliberate replay is only offered to a different installation.
      select a.source into chosen from planets_at_home.missions a
        where a.purpose='first' and a.report->'result'->>'verdict'='Repeat for review'
          and a.client<>device and not exists(
            select from planets_at_home.missions b where b.source=a.source and b.purpose='followup'
              and (b.submitted is not null or (b.released is null and b.expires>ms)))
        order by a.submitted limit 1;
      if chosen is not null then
        kind := 'followup';
      else
        -- Visit the first new source of each region before draining one patch.
        select t.source into chosen from planets_at_home.targets t
          where not t.done and not exists(select from planets_at_home.missions a
            where a.source=t.source and a.released is null and a.expires>ms and a.submitted is null)
          order by t.rank_in_cell,t.lottery limit 1;
      end if;
      if chosen is null then return '{"state":"empty"}'; end if;
      insert into planets_at_home.missions(id,signature,client,source,purpose,started,expires)
        values(gen_random_uuid(),sig,device,chosen,kind,ms,ms+1800000) returning * into m;
      delete from planets_at_home.missions where submitted is null and expires<=ms-86400000;
    end if;
  elsif m.id is null then return '{"error":410}';
  elsif op='release' then
    if m.submitted is not null then return '{"error":409}'; end if;
    if m.released is null then
      update planets_at_home.missions set released=ms where id=m.id;
      -- Rotate this candidate to avoid blocking the queue on a missing product.
      update planets_at_home.targets set lottery=random(), rank_in_cell=greatest(rank_in_cell,2)
        where source=m.source and not done;
    end if;
    return '{"state":"released"}';
  elsif m.submitted is not null then
    if data is distinct from m.report then return '{"error":409}'; end if;
  elsif m.released is not null or m.expires<=ms then return '{"error":410}';
  elsif (data->>'source_id') is distinct from m.source or (data->>'method') is distinct from 'gaia-g-v1'
    or (data->>'release') is distinct from 'Gaia DR4' then return '{"error":400}';
  else
    update planets_at_home.missions set submitted=ms,report=data where id=m.id returning * into m;
  end if;
  return jsonb_build_object('id',m.id,'source',m.source,'purpose',m.purpose,'started',m.started,
    'expires',m.expires,'submitted',m.submitted,'report',m.report);
end $$;

-- A failed fetch never advances a cursor or counts as a queried tile.
create or replace function planets_at_home.failed_page_v2()
returns void language plpgsql set search_path=pg_catalog as $$
begin
  update planets_at_home.tiles t set failures=t.failures+1,
    retry_at=now()+least(t.failures+1,12)*interval '30 minutes'
    from planets_at_home.ingestion i where t.cell=i.cell;
  update planets_at_home.ingestion set ticket=null,until_time=null,taken=false,last_outcome='failed',
    archive_job=null,job_waits=0,consecutive_failures=consecutive_failures+1,
    cooldown=now()+case when consecutive_failures>=2 then interval '6 hours' else interval '1 hour' end
    where singleton;
end $$;

create or replace function public.pah_survey_import_v2(op text, nonce uuid, items jsonb default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  job planets_at_home.ingestion;
  tile planets_at_home.tiles;
  p jsonb;
  last_id bigint;
  n integer;
  inserted integer;
  wait_until timestamptz;
begin
  perform planets_at_home.authorize_request();
  select * into job from planets_at_home.ingestion
    where singleton and ticket=nonce and until_time>clock_timestamp() for update;
  if not found then return '{"error":409}'; end if;
  select * into tile from planets_at_home.tiles where cell=job.cell for update;
  if op='begin' and not job.taken then
    update planets_at_home.ingestion set taken=true where singleton;
    return jsonb_build_object('cell',job.cell,'after',tile.cursor_id,'limit',job.page_size)
      || case when job.archive_job is null then '{}'::jsonb
              else jsonb_build_object('job',job.archive_job) end;
  end if;
  if op='begin' or not job.taken then return '{"error":409}'; end if;
  if op in ('defer','fail') and items ? 'delay' then
    if jsonb_typeof(items->'delay') is distinct from 'number'
       or (items->>'delay') !~ '^[0-9]{1,9}$' then return '{"error":400}'; end if;
    wait_until:=now()+greatest(3600,(items->>'delay')::integer)*interval '1 second';
  end if;
  if op='defer' then
    -- Retain the page and cursor, but require a new ticket for every poll.
    -- A rejected deferral leaves this ticket available for the failure path.
    if job.job_waits>=5 or jsonb_typeof(items->'job') is distinct from 'string'
       or items-'delay' is distinct from jsonb_build_object('job',items->'job')
       or (items->>'job') !~ '^[A-Za-z0-9_-]{1,100}$'
       or (job.archive_job is not null and job.archive_job<>(items->>'job')) then
      return '{"error":400}';
    end if;
    update planets_at_home.ingestion set ticket=null,until_time=null,taken=false,
      archive_job=items->>'job',job_waits=job_waits+1,last_outcome='queued',
      cooldown=wait_until where singleton;
    return '{"ok":true}';
  end if;
  if op='fail' then
    perform planets_at_home.failed_page_v2();
    if items->'blocked'='true'::jsonb then
      update planets_at_home.ingestion set last_outcome='paused',cooldown=null where singleton;
    elsif wait_until is not null then
      update planets_at_home.ingestion set cooldown=greatest(cooldown,wait_until) where singleton;
    end if;
    return '{"ok":true}';
  end if;
  if op is distinct from 'finish' or jsonb_typeof(items) is distinct from 'array'
    or jsonb_array_length(items)>job.page_size then return '{"error":400}'; end if;
  n:=jsonb_array_length(items);
  last_id:=coalesce(tile.cursor_id::bigint, (job.cell::bigint << 51) - 1);
  for p in select value from jsonb_array_elements(items) loop
    if jsonb_typeof(p->'source') is distinct from 'string' or (p->>'source') !~ '^[1-9][0-9]{0,18}$'
      or ((p->>'source')::bigint >> 51)<>job.cell or (p->>'source')::bigint<=last_id
      or jsonb_typeof(p->'ra') is distinct from 'number' or jsonb_typeof(p->'dec') is distinct from 'number' then
      return '{"error":400}';
    end if;
    last_id:=(p->>'source')::bigint;
  end loop;
  insert into planets_at_home.targets(source,ra,dec,rank_in_cell)
    select obj->>'source',(obj->>'ra')::float8,(obj->>'dec')::float8,tile.seen+idx-1
    from jsonb_array_elements(items) with ordinality as r(obj,idx)
    on conflict(source) do nothing;
  get diagnostics inserted=row_count;
  update planets_at_home.tiles set queried_at=now(), pages=pages+1, seen=seen+n,
    cursor_id=case when n>0 then last_id::text else cursor_id end,
    exhausted=(n=0),failures=0,retry_at=null where cell=job.cell;
  update planets_at_home.ingestion set ticket=null,until_time=null,taken=false,archive_job=null,job_waits=0,
    last_count=inserted,last_outcome='complete',consecutive_failures=0,cooldown=null where singleton;
  return jsonb_build_object('ok',true,'inserted',inserted);
end $$;

-- Allocate one sky region per tick. A permutation spreads successive pages
-- across the twelve HEALPix base faces. Start with breadth, then refill on demand.
create or replace function planets_at_home.reserve_page_v2()
returns uuid language plpgsql set search_path=pg_catalog as $$
declare
  job planets_at_home.ingestion;
  waiting integer;
  secret uuid;
begin
  select * into job from planets_at_home.ingestion where singleton for update;
  if job.ticket is not null then
    if job.until_time<=clock_timestamp() then perform planets_at_home.failed_page_v2(); end if;
    return null;
  end if;
  if job.last_outcome='paused' or job.cooldown>now()
    or job.last_attempt>now()-interval '30 minutes' then return null; end if;
  -- Leave space for outstanding receipts and for normal database overhead.
  if pg_database_size(current_database()) >= 400000000 then
    update planets_at_home.ingestion set last_outcome='storage limit' where singleton;
    return null;
  end if;
  -- The outstanding archive job already has a query bound to its exact page.
  -- Only new queries can switch regions or adjust their size to the backlog.
  if job.archive_job is null then
    select count(*) into waiting from (select 1 from planets_at_home.targets where not done limit 2048) t;
    select cell into job.cell from planets_at_home.tiles
      where not exhausted and (retry_at is null or retry_at<=now()) and (pages=0 or waiting<2048)
      order by pages, (cell*1901)%3072 limit 1;
    if not found then return null; end if;
    job.page_size:=case when waiting<512 then 256 when waiting<2048 then 64 else 8 end;
  end if;
  secret:=gen_random_uuid();
  update planets_at_home.ingestion set ticket=secret,cell=job.cell,page_size=job.page_size,
    until_time=clock_timestamp()+interval '2 minutes',taken=false,last_attempt=now(),
    last_outcome='pending',last_count=null,cooldown=null where singleton;
  return secret;
end $$;

revoke all on all tables in schema planets_at_home from public, anon, authenticated, service_role;
revoke all on all functions in schema planets_at_home from public, anon, authenticated, service_role;
revoke all on function public.pah_survey_write_v2(jsonb),public.pah_survey_import_v2(text,uuid,jsonb)
  from public, anon, authenticated, service_role;
grant execute on function public.pah_survey_write_v2(jsonb),public.pah_survey_import_v2(text,uuid,jsonb) to anon;
