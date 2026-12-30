-- Apply after research.sql. The survey ledger and TESS receipts stay unchanged.
begin;

-- A report can be pending scientific review, but its association and files
-- must be ready before it can consume volunteer slots. Pin the exact receipt
-- so an earlier unverified submission cannot capture the round. The manifest
-- may be installed before a local fixture has been loaded.
create table if not exists planets_at_home.peer_inputs (
  source_id text primary key check (source_id ~ '^[1-9][0-9]{0,18}$'),
  research_id text unique not null check (research_id ~ '^[0-9a-f]{64}$')
);
alter table planets_at_home.peer_inputs enable row level security;
revoke all on table planets_at_home.peer_inputs from public, anon, authenticated, service_role;
insert into planets_at_home.peer_inputs (source_id,research_id) values
  ('6593678533494466944','1295657269890cad4c559696ac6684fabd9c3fc8318dd91130cb3aeabdd0f404')
  on conflict do nothing;

create table if not exists planets_at_home.research_clients (
  research_id text primary key references planets_at_home.research(id) on delete restrict,
  client text not null check (client ~ '^[0-9a-f]{64}$')
);

create table if not exists planets_at_home.peer_reviews (
  id uuid primary key default gen_random_uuid(),
  research_id text not null references planets_at_home.research(id) on delete restrict,
  signature text unique not null check (signature ~ '^[0-9a-f]{64}$'),
  client text not null check (client ~ '^[0-9a-f]{64}$'),
  credit text check (credit ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$'),
  started timestamptz not null,
  expires timestamptz not null check (expires > started),
  released timestamptz,
  submitted timestamptz,
  finding jsonb,
  check ((submitted is null) = (finding is null)),
  check (submitted is null or (released is null and submitted < expires and jsonb_typeof(finding)='object'))
);
create index if not exists peer_research on planets_at_home.peer_reviews(research_id);
create index if not exists peer_started on planets_at_home.peer_reviews(started);
create index if not exists peer_client on planets_at_home.peer_reviews(client,started);
create unique index if not exists peer_one_vote on planets_at_home.peer_reviews(research_id,client)
  where submitted is not null;
create unique index if not exists peer_one_byline on planets_at_home.peer_reviews(research_id,lower(credit))
  where submitted is not null and credit is not null;
alter table planets_at_home.research_clients enable row level security;
alter table planets_at_home.peer_reviews enable row level security;
revoke all on table planets_at_home.research_clients, planets_at_home.peer_reviews
  from public, anon, authenticated, service_role;

-- Only an original submission can identify its installation. Share the existing
-- writer's lock so a replay cannot attach an identity to a legacy receipt.
create or replace function public.pah_peer_research_v1(payload jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  fresh boolean;
  saved jsonb;
begin
  perform planets_at_home.authorize_request();
  if jsonb_typeof(payload->'client') is distinct from 'string' or (payload->>'client') !~ '^[0-9a-f]{64}$'
    then return '{"error":400}'; end if;
  lock table planets_at_home.research in share row exclusive mode;
  fresh := not exists (select from planets_at_home.research where id=payload->>'id');
  saved := public.pah_research_write_v1(payload - 'client');
  if fresh and saved ? 'id' then
    insert into planets_at_home.research_clients(research_id,client) values (saved->>'id',payload->>'client');
  end if;
  return saved;
end $$;

-- One round per source, anchored to the registered report. Both assignment
-- and public counts use the same definition of an occupied seat.
create or replace function planets_at_home.peer_rounds_v1(at_time timestamptz)
returns table (research_id text, created timestamptz, active bigint, submitted bigint, latest timestamptz)
language sql stable set search_path=pg_catalog as $$
  select r.id,r.submitted,
    count(*) filter (where v.submitted is null and v.released is null and v.expires>at_time),
    count(v.submitted),max(v.submitted)
  from planets_at_home.peer_inputs i
  join planets_at_home.research r on r.id=i.research_id and r.report->>'source_id'=i.source_id
  left join planets_at_home.peer_reviews v on v.research_id=r.id
  group by r.id,r.submitted
$$;

create or replace function planets_at_home.peer_task_v1(report jsonb)
returns jsonb language sql immutable strict set search_path=pg_catalog as $$
  select jsonb_build_object('source_id',report->'source_id','tic',report->'tic',
    'training',(
      select jsonb_agg(jsonb_build_object('sector',value->'sector','sha256',value->'sha256') order by idx)
      from jsonb_array_elements(report->'training') with ordinality as i(value,idx)),
    'checks',(
      select jsonb_agg(jsonb_build_object('sector',value->'sector','sha256',value->'sha256') order by idx)
      from jsonb_array_elements(report->'checks') with ordinality as i(value,idx)))
$$;

create or replace function planets_at_home.peer_receipt_v1(v planets_at_home.peer_reviews)
returns jsonb language sql stable strict set search_path=pg_catalog as $$
  select jsonb_build_object('state','submitted','id',v.id,'finding',v.finding,
    'submitted',to_char(v.submitted at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    || case when v.credit is null then '{}'::jsonb else jsonb_build_object('credit',v.credit) end
$$;

create or replace function public.pah_peer_v1(payload jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  op text := payload->>'action';
  device text := payload->>'client';
  sig text := payload->>'signature';
  byline text := payload->>'credit';
  data jsonb := payload->'finding';
  extra jsonb;
  as_of timestamptz;
  v planets_at_home.peer_reviews;
  chosen text;
  task jsonb;
  item jsonb;
  no_signal boolean;
begin
  perform planets_at_home.authorize_request();
  if op is null or op not in ('claim','mine','submit','release')
    or jsonb_typeof(payload->'client') is distinct from 'string' or device !~ '^[0-9a-f]{64}$'
    or jsonb_typeof(payload->'signature') is distinct from 'string' or sig !~ '^[0-9a-f]{64}$'
    then return '{"error":400}'; end if;
  extra := payload - array['action','client','signature'];
  if op='claim' then
    if extra - 'credit' <> '{}' or (extra ? 'credit' and (jsonb_typeof(extra->'credit') <> 'string'
      or byline !~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$')) then return '{"error":400}'; end if;
  elsif op='submit' then
    if extra - array['id','finding'] <> '{}' or jsonb_typeof(data) is distinct from 'object'
      or (payload->>'id') is null
      or (payload->>'id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      then return '{"error":400}'; end if;
  elsif extra <> '{}' then return '{"error":400}';
  end if;

  -- Serialize short peer transitions, independent of the Gaia and TESS writers.
  lock table planets_at_home.peer_reviews in share row exclusive mode;
  as_of := clock_timestamp();
  select * into v from planets_at_home.peer_reviews where signature=sig;
  if not found then
    if op<>'claim' then return '{"error":410}'; end if;
    if exists (select from planets_at_home.peer_reviews where client=device
      and submitted is null and released is null and expires>as_of) then return '{"error":409}'; end if;
    if (select count(*) from planets_at_home.peer_reviews
        where submitted is null and released is null and expires>as_of)>=150
      or (select count(*)>=30 or count(*) filter (where started>as_of-interval '1 minute')>=10
            or count(*) filter (where client=device)>=5
          from planets_at_home.peer_reviews where started>as_of-interval '5 minutes')
      then return '{"error":429}'; end if;

    select r.id into chosen from planets_at_home.peer_rounds_v1(as_of) q
      join planets_at_home.research r on r.id=q.research_id
      join planets_at_home.missions m on m.id=r.receipt
      left join planets_at_home.research_clients c on c.research_id=r.id
      where q.active+q.submitted<3 and m.client<>device and c.client is distinct from device
        and (byline is null or (lower(m.report->>'credit') is distinct from lower(byline)
          and lower(r.report->>'credit') is distinct from lower(byline)))
        and not exists (select from planets_at_home.peer_reviews p
          where p.research_id=r.id and (p.submitted is not null or (p.released is null and p.expires>as_of))
            and (p.client=device or lower(p.credit)=lower(byline)))
      order by q.submitted desc,q.active desc,q.created,r.id limit 1;
    if chosen is null then return '{"state":"empty"}'; end if;
    insert into planets_at_home.peer_reviews(research_id,signature,client,credit,started,expires)
      values (chosen,sig,device,byline,as_of,as_of+interval '1 hour') returning * into v;
    delete from planets_at_home.peer_reviews where submitted is null and expires<=as_of-interval '1 day';
  elsif v.client<>device or (op='claim' and byline is distinct from v.credit)
    or (op='submit' and v.id::text<>payload->>'id') then return '{"error":409}';
  elsif v.submitted is not null then
    if op='release' or (op='submit' and data<>v.finding) then return '{"error":409}'; end if;
    return planets_at_home.peer_receipt_v1(v);
  elsif op='release' then
    update planets_at_home.peer_reviews set released=as_of where id=v.id and released is null;
    return '{"state":"released"}';
  elsif v.released is not null or v.expires<=as_of then return '{"error":410}';
  end if;

  select planets_at_home.peer_task_v1(report) into task from planets_at_home.research where id=v.research_id;
  if op<>'submit' then
    return jsonb_build_object('state','assigned','id',v.id,'task',task,
      'expires',to_char(v.expires at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
      || case when v.credit is null then '{}'::jsonb else jsonb_build_object('credit',v.credit) end;
  end if;

  -- The API validates the science. Recheck the public shape, including nested
  -- fields, and bind the frozen finding to the exact ordered files on loan.
  if data - array['source_id','tic','training','checks','period_days','epoch_btjd','duration_days','concern'] <> '{}'
    or jsonb_typeof(data->'training') is distinct from 'array'
    or jsonb_typeof(data->'checks') is distinct from 'array'
    or jsonb_typeof(data->'concern') is distinct from 'string'
    or data->>'concern' not in ('none','alias','blend','binary','systematics','coverage')
    then return '{"error":400}'; end if;
  if data->'training' is distinct from task->'training' or planets_at_home.peer_task_v1(data)<>task
    then return '{"error":409}'; end if;
  no_signal := data->'period_days'='null'::jsonb;
  if no_signal then
    if data->'epoch_btjd' is distinct from 'null'::jsonb or data->'duration_days' is distinct from 'null'::jsonb
      then return '{"error":400}'; end if;
  else
    if jsonb_typeof(data->'period_days') is distinct from 'number'
      or jsonb_typeof(data->'epoch_btjd') is distinct from 'number'
      or jsonb_typeof(data->'duration_days') is distinct from 'number' then return '{"error":400}'; end if;
    if (data->>'period_days')::numeric not between 0.2 and 1000
      or (data->>'epoch_btjd')::numeric <= 0 or (data->>'epoch_btjd')::numeric >= 100000
      or (data->>'duration_days')::numeric <= 0 or (data->>'duration_days')::numeric > 1
      or (data->>'duration_days')::numeric * 4 >= (data->>'period_days')::numeric
      then return '{"error":400}'; end if;
  end if;
  for item in select value from jsonb_array_elements(data->'checks') loop
    if item - array['sector','sha256','covered','dips','median_ppt'] <> '{}'
      or jsonb_typeof(item->'covered') is distinct from 'number' or (item->>'covered') !~ '^(0|[1-9][0-9]{0,2}|1000)$'
      or jsonb_typeof(item->'dips') is distinct from 'number' or (item->>'dips') !~ '^[0-9]{1,4}$'
      or item->'dips' > item->'covered' or (no_signal and item->>'covered'<>'0')
      or jsonb_typeof(item->'median_ppt') is distinct from
        (case when item->>'covered'='0' then 'null' else 'number' end)
      then return '{"error":400}'; end if;
  end loop;
  update planets_at_home.peer_reviews set submitted=as_of,finding=data where id=v.id returning * into v;
  return planets_at_home.peer_receipt_v1(v);
end $$;

create or replace function public.pah_peer_read_v1(opts jsonb)
returns jsonb language plpgsql stable security definer set search_path=pg_catalog as $$
declare
  target text;
  q record;
  result jsonb;
begin
  perform planets_at_home.authorize_request();
  if jsonb_typeof(opts) is distinct from 'object' then return '{"error":400}'; end if;
  if opts='{}' then
    return (
      with rounds as (select * from planets_at_home.peer_rounds_v1(statement_timestamp()))
      select jsonb_build_object('rounds',count(*),'open',coalesce(sum(3-active-submitted),0),
        'active',coalesce(sum(active),0),'submitted',coalesce(sum(submitted),0),
        'complete',count(*) filter (where submitted=3),'closed',(
          select coalesce(jsonb_agg(research_id order by latest desc,research_id),'[]'::jsonb)
          from (select research_id,latest from rounds where submitted=3 order by latest desc,research_id limit 20) closed))
      from rounds
    );
  elsif opts-'research'='{}' and jsonb_typeof(opts->'research')='string'
    and (opts->>'research') ~ '^[0-9a-f]{64}$' then target := opts->>'research';
  elsif opts-'receipt'='{}' and (opts->>'receipt') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    select research_id into target from planets_at_home.peer_reviews
      where id=(opts->>'receipt')::uuid and submitted is not null;
  else return '{"error":400}';
  end if;
  select * into q from planets_at_home.peer_rounds_v1(statement_timestamp()) where research_id=target;
  if not found then return '{"error":404}'; end if;
  result := jsonb_build_object('active',q.active,'submitted',q.submitted);
  if q.submitted<3 then return result; end if;
  return result || jsonb_build_object('research',target,
    'report',(select report from planets_at_home.research where id=target),
    'reviews',(select jsonb_agg(planets_at_home.peer_receipt_v1(p) order by p.id)
               from planets_at_home.peer_reviews p where p.research_id=target and p.submitted is not null));
end $$;

revoke all on function planets_at_home.peer_rounds_v1(timestamptz), planets_at_home.peer_task_v1(jsonb),
  planets_at_home.peer_receipt_v1(planets_at_home.peer_reviews), public.pah_peer_research_v1(jsonb),
  public.pah_peer_v1(jsonb), public.pah_peer_read_v1(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.pah_peer_research_v1(jsonb), public.pah_peer_v1(jsonb),
  public.pah_peer_read_v1(jsonb) to anon;
notify pgrst, 'reload schema';
commit;
