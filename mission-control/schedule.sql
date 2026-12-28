-- Production only. Apply after deploying the new endpoints. A fork needs its own
-- endpoint, private database and scheduler. Run this as the project owner.
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create or replace function planets_at_home.pull_sky_page()
returns bigint language plpgsql set search_path=pg_catalog as $$
declare
  nonce uuid;
  request bigint;
begin
  nonce:=planets_at_home.reserve_page_v2();
  if nonce is null then return null; end if;
  select net.http_post(
    url:='https://planets-at-home.vercel.app/api/refill',
    headers:=jsonb_build_object('Content-Type','application/json','x-planets-import',nonce::text),
    body:='{}'::jsonb,
    timeout_milliseconds:=70000
  ) into request;
  update planets_at_home.ingestion set request_id=request where singleton;
  return request;
end $$;
revoke all on function planets_at_home.pull_sky_page() from public, anon, authenticated, service_role;
-- Stagger requests away from the top of the hour. The database enforces
-- a separate minimum interval, including on manual dispatches.
select cron.schedule('planets-at-home-gaia-dr4','13,43 * * * *',
                     'select planets_at_home.pull_sky_page()');
commit;
