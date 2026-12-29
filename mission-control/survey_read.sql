-- Apply after the survey tables, in the same transaction. The overview, log,
-- export and receipt endpoints all use a single statement snapshot. Restrict
-- output to the public fields, even if the private ledger gains new columns.
create or replace function planets_at_home.iso_v2(ms bigint)
returns text language sql stable strict set search_path = pg_catalog as $$
  select to_char(to_timestamp(ms / 1000.0) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
$$;

create or replace function planets_at_home.receipt_v2(m planets_at_home.missions)
returns jsonb language sql stable set search_path = pg_catalog as $$
  select jsonb_build_object(
    'id', m.id, 'source_id', m.source, 'purpose', m.purpose,
    'started', planets_at_home.iso_v2(m.started), 'state', 'submitted',
    'submitted', planets_at_home.iso_v2(m.submitted), 'report', m.report)
$$;

-- Only format rows that made the page. A LEFT JOIN can supply an empty m.
create or replace function planets_at_home.event_v2(
  m planets_at_home.missions, sid text, lon double precision, lat double precision)
returns jsonb language sql stable set search_path = pg_catalog as $$
  select jsonb_build_object('source_id', sid, 'ra', lon, 'dec', lat)
    || case when m.id is null then jsonb_build_object('state', 'open')
    else jsonb_build_object('id', m.id, 'purpose', m.purpose,
                            'started', planets_at_home.iso_v2(m.started))
      || case when m.submitted is null then
            jsonb_build_object('state', 'assigned', 'expires', planets_at_home.iso_v2(m.expires))
          else jsonb_build_object(
            'state', 'submitted', 'submitted', planets_at_home.iso_v2(m.submitted),
            'verdict', m.report #>> '{result,verdict}', 'period', m.report #> '{result,period_days}',
            'visits', (m.report #>> '{result,early_visits}')::int
                    + (m.report #>> '{result,late_visits}')::int)
            || case when m.report ? 'credit' then jsonb_build_object('credit',m.report->>'credit')
                    else '{}'::jsonb end
          end
    end
$$;

revoke all on function planets_at_home.iso_v2(bigint),
  planets_at_home.receipt_v2(planets_at_home.missions),
  planets_at_home.event_v2(planets_at_home.missions,text,double precision,double precision)
  from public, anon, authenticated, service_role;

create or replace function public.pah_survey_read_v2(opts jsonb)
returns jsonb language plpgsql stable security definer set search_path = pg_catalog as $$
declare
  v_now bigint := floor(extract(epoch from statement_timestamp()) * 1000)::bigint;
  v_after uuid;
  v_log text;
  v_filter text;
  v_cell integer;
  v_offset integer;
begin
  perform planets_at_home.authorize_request();
  if opts ? 'candidates' then
    if opts <> '{"candidates":"all"}'::jsonb then return '{"error":400}'::jsonb; end if;
    -- One submitted first pass per source. Keep every completed recheck,
    -- even if it failed to recover the signal or sampled too few cycles.
    return (
      select jsonb_build_object(
        'asOf', planets_at_home.iso_v2(v_now),
        'reports', coalesce(jsonb_agg(planets_at_home.receipt_v2(m)
          order by m.source collate "C", m.purpose collate "C", m.id), '[]'::jsonb))
      from planets_at_home.missions f
      join planets_at_home.missions m on m.source=f.source and m.submitted is not null
      where f.submitted is not null and f.purpose='first'
        and f.report->'result'->>'verdict'='Repeat for review'
    );
  end if;

  if opts->>'leaderboard' = 'all' then
    -- One row per exact public nickname. The API moderates names before ranking.
    return (
      with totals as (
        select (m.report->>'credit') collate "C" as credit,
               count(*) as reports, count(distinct m.source) as stars,
               sum((m.report #>> '{result,early_visits}')::int
                 + (m.report #>> '{result,late_visits}')::int) as visits,
               count(*) filter (where m.purpose='followup') as followups,
               (array_agg(m.id order by m.submitted desc, m.id))[1] as latest,
               planets_at_home.iso_v2(max(m.submitted)) as "lastSubmitted"
        from planets_at_home.missions m
        where m.submitted is not null and nullif(m.report->>'credit','') is not null
        group by 1
      )
      select jsonb_build_object(
        'asOf', planets_at_home.iso_v2(v_now),
        'returned', (select count(*) from planets_at_home.missions where submitted is not null),
        'contributors', coalesce(jsonb_agg(totals order by credit), '[]'::jsonb))
      from totals
    );
  end if;

  if opts ? 'receipt' then
    return coalesce((
      select planets_at_home.receipt_v2(m)
      from planets_at_home.missions m
      where m.id = (opts->>'receipt')::uuid and m.submitted is not null
    ), jsonb_build_object('error', 404));
  end if;

  if opts->>'export' = 'json' then
    -- UUID keyset paging. Fetch one lookahead ID to avoid an extra request
    -- when the report count happens to be an exact multiple of 500.
    v_after := coalesce((opts->>'after')::uuid, '00000000-0000-0000-0000-000000000000'::uuid);
    return (
      with candidates as materialized (
        select id from planets_at_home.missions
        where id > v_after and submitted is not null order by id limit 501
      ), page as (
        select id from candidates order by id limit 500
      )
      select jsonb_build_object(
        'asOf', planets_at_home.iso_v2(v_now), 'method', 'gaia-g-v1', 'release', 'Gaia DR4',
        'reports', coalesce(jsonb_agg(planets_at_home.receipt_v2(m) order by p.id), '[]'::jsonb),
        'next', case when (select count(*) from candidates) > 500
                     then (select id from page order by id desc limit 1) end)
      from page p join planets_at_home.missions m using (id)
    );
  end if;

  if opts ? 'log' then
    v_log := opts->>'log';
    v_filter := coalesce(opts->>'q', '');
    v_cell := (opts->>'cell')::integer;
    v_offset := coalesce((opts->>'offset')::integer, 0);
    if v_log is null or v_log not in ('recent','all','open','active','done','flag')
       or v_filter !~ '^[0-9]{0,19}$' or v_offset < 0 or v_cell not between 0 and 3071 then
      return jsonb_build_object('error', 400);
    end if;
    return (
      with hits as materialized (
        select t.source, t.ra, t.dec, t.added_at, m.id, coalesce(m.submitted, m.started) as changed
        from planets_at_home.targets t
        left join planets_at_home.missions m on m.source = t.source
          and (m.submitted is not null or (m.released is null and m.expires > v_now))
        where (v_cell is null or t.cell = v_cell)
          and (v_filter = '' or strpos(t.source, v_filter) > 0)
          and case v_log
            when 'all' then true
            when 'recent' then m.id is not null
            when 'open' then m.id is null
            when 'active' then m.id is not null and m.submitted is null
            when 'done' then m.submitted is not null and m.report #>> '{result,verdict}' <> 'Repeat for review'
            when 'flag' then m.submitted is not null and m.report #>> '{result,verdict}' = 'Repeat for review'
          end
      ), page as (
        select * from hits
        order by changed desc nulls last, id, added_at desc, source
        limit 8 offset v_offset
      )
      select jsonb_build_object(
        'events', coalesce(jsonb_agg(planets_at_home.event_v2(m,p.source,p.ra,p.dec)
                    order by p.changed desc nulls last,p.id,p.added_at desc,p.source), '[]'::jsonb),
        'count', (select count(*) from hits), 'offset', v_offset)
      from page p left join planets_at_home.missions m on m.id = p.id
    );
  end if;

  -- The denominator is all equal-area order-4 cells. Separate a catalogue
  -- query, a returned report and an adequately sampled source. A second
  -- pass can add evidence but never counts a source or region twice.
  return (
    with activity as materialized (
      select m.id, m.source, m.client, m.submitted, coalesce(m.submitted,m.started) as changed,
             m.report #>> '{result,verdict}' as verdict
      from planets_at_home.missions m
      where m.submitted is not null or (m.released is null and m.expires > v_now)
    ), by_source as (
      select source, max(changed) as changed,
             bool_or(submitted is null) as active,
             bool_or(submitted is not null) as checked,
             bool_or(submitted is not null and verdict <> 'Insufficient coverage') as screened,
             bool_or(verdict = 'Repeat for review') as flagged
      from activity group by source
    ), stars as materialized (
      select t.cell, t.source, t.ra, t.dec, t.pilot, t.added_at, b.changed,
             b.checked, b.screened, b.active, b.flagged,
             case when b.active then 1 when b.flagged then 2 when b.checked then 3 else 4 end as priority
      from planets_at_home.targets t left join by_source b using (source)
    ), by_cell as (
      select cell, count(*) as loaded, count(*) filter (where checked) as checked,
             count(*) filter (where screened) as screened, count(*) filter (where active) as active,
             count(*) filter (where flagged) as flagged, count(*) filter (where pilot) as seeds,
             count(*) filter (where priority = 4) as available
      from stars group by cell
    ), totals as (
      select count(*) as all_cells, count(c.cell) filter (where c.checked > 0) as represented,
             count(c.cell) filter (where c.screened > 0) as sampled,
             count(t.queried_at) as queried, count(*) filter (where t.exhausted) as exhausted,
             planets_at_home.iso_v2(floor(extract(epoch from max(t.queried_at)) * 1000)::bigint) as latest,
             coalesce(sum(c.loaded),0) as loaded, coalesce(sum(c.checked),0) as checked,
             coalesce(sum(c.available),0) as available, coalesce(sum(c.seeds),0) as seeds,
             coalesce(sum(c.screened),0) as screened, coalesce(sum(c.flagged),0) as flagged,
             coalesce(jsonb_agg(jsonb_build_array(
               t.cell, coalesce(c.loaded,0), coalesce(c.checked,0), coalesce(c.screened,0),
               coalesce(c.active,0), coalesce(c.flagged,0), t.queried_at is not null, t.exhausted
             ) order by t.cell) filter (where c.cell is not null or t.queried_at is not null),
             '[]'::jsonb) as cells
      from planets_at_home.tiles t left join by_cell c using (cell)
    ), pins as (
      select source, ra, dec, priority, changed, added_at from stars
      order by priority, changed desc, added_at desc, source limit 2000
    ), latest_events as (
      select id, changed from activity order by changed desc, id limit 32
    )
    select jsonb_build_object(
      'project', 'Planets@Home', 'release', 'Gaia DR4', 'method', 'gaia-g-v1',
      'asOf', planets_at_home.iso_v2(v_now), 'total', s.loaded, 'available', s.available,
      'covered', s.checked, 'review', s.flagged, 'returned', a.returned,
      'active', a.active, 'agents', a.agents,
      'events', coalesce((
        select jsonb_agg(planets_at_home.event_v2(m,t.source,t.ra,t.dec) order by e.changed desc,e.id)
        from latest_events e join planets_at_home.missions m on m.id = e.id
        join planets_at_home.targets t on t.source = m.source
      ), '[]'::jsonb),
      'coverage', jsonb_build_object(
        'order', 4, 'total', s.all_cells, 'queried', s.queried, 'exhausted', s.exhausted,
        'represented', s.represented, 'sampled', s.sampled, 'screened', s.screened,
        'archiveTargets', s.loaded - s.seeds, 'seedTargets', s.seeds,
        'lastImport', s.latest,
        'lastAttempt', planets_at_home.iso_v2(floor(extract(epoch from i.last_attempt)*1000)::bigint),
        'lastOutcome', i.last_outcome,
        'retryAfter', planets_at_home.iso_v2(floor(extract(epoch from i.cooldown)*1000)::bigint),
        'cells', s.cells, 'markers', coalesce((
          select jsonb_agg(jsonb_build_array(p.source,p.ra,p.dec,
                     case p.priority when 1 then 'active' when 2 then 'flag'
                                     when 3 then 'done' else 'open' end)
                   order by p.priority, p.changed desc, p.added_at desc, p.source)
          from pins p
        ), '[]'::jsonb)))
    from totals s cross join (
      select count(submitted) as returned, count(*) filter (where submitted is null) as active,
             count(distinct client) as agents from activity
    ) a cross join planets_at_home.ingestion i
    where i.singleton
  );
end;
$$;

revoke all on function public.pah_survey_read_v2(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.pah_survey_read_v2(jsonb) to anon;
