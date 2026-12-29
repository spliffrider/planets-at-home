import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { migration } from "../scripts/migrate.mjs";
import { survey, dispatch, readOptions, ids, writePayload } from "../lib/queue.mjs";
import { refill } from "../api/refill.js";

const claim=(agent=randomUUID())=>({action:"claim",key:randomUUID(),agent});
const result=(slot,verdict="No convincing signal")=>({
  source_id:slot.source_id, release:"Gaia DR4", method:"gaia-g-v1",
  input_sha256:"a".repeat(64),first_g_obs_time:1714.8,
  result:{verdict,early_visits:verdict==="Insufficient coverage"?22:62, late_visits:30,
    early_cycles:0,late_cycles:0,period_days:null,epoch_day:null,duration_days:null,score:null}
});
const submit=(c,slot,verdict)=>({action:"submit",key:c.key,report:result(slot,verdict)});
const refused=code=>err=>err.status===code;

test("paging options are bounded and clients never send a raw lease to the database",()=>{
  assert.deepEqual(readOptions({log:"all",cell:"0",offset:"8",q:"000"}),{log:"all",cell:0,offset:8,q:"000"});
  for(const opts of [{log:"all",q:"1E8"},{log:"open",cell:"3072"},{log:"recent",offset:"-1"},
    {log:"open",cell:["2"]},{after:"fake"},{log:"invalid"},{export:"json",after:"1"}]){
    assert.throws(()=>readOptions(opts),refused(400));
  }
  const c=claim(),text=JSON.stringify(writePayload(c));
  assert.ok(!text.includes(c.key) && !text.includes(c.agent));
  assert.throws(()=>writePayload({...c,extra:"x"}),refused(400));
  assert.throws(()=>writePayload({...c,agent:c.key}),refused(400));
});

test("public credit is an optional strict byline, never an identity on a reservation",()=>{
  const c=claim(), body=submit(c,{source_id:ids[0]});
  const name=credit=>({...body,report:{...body.report,credit}});
  assert.ok(!Object.hasOwn(writePayload(body).report,"credit"));
  for(const credit of ["J","Observer_4-a","x".repeat(32)]){
    assert.equal(writePayload(name(credit)).report.credit,credit);
  }
  for(const value of [null,1,false,{},["Name"],"","a".repeat(33),"Unknown User","_admin",
    "@handle","user@example.org","<img>","a\n"," Bob","王","a\u200b","AnOnYmOuS",c.key,c.agent]){
    assert.throws(()=>writePayload(name(value)),refused(400));
  }
  assert.throws(()=>writePayload({...c,credit:"Sky"}),refused(400));
  assert.throws(()=>writePayload({...body,credit:"Sky"}),refused(400));
  assert.throws(()=>writePayload({...body,report:{...body.report,credit:"Sky",metadata:{}}}),refused(400));
});

test("prohibited bylines never reach storage even if the submitting client skips checks",async()=>{
  const body=submit(claim(),{source_id:ids[0]});
  let writes=0;
  const store={async writeSurvey(){writes++;return {state:"empty"}}};
  for(const credit of ["H1t_l3r","n_a_Z_i","n4z1","Star-Naaazii2","s1eg_h31l","x1488x","W-h-i-t-e_Power"]){
    const packet={...body,report:{...body.report,credit}};
    await assert.rejects(survey(store,{method:"POST",body:packet}),
      e=>e.status===400 && e.message.includes("another") && !e.message.includes(credit));
  }
  assert.equal(writes,0);
  for(const credit of ["Ignazio","Sky_88","Cassiopeia","Star-14"])
    assert.equal(writePayload({...body,report:{...body.report,credit}}).report.credit,credit);
});

test("a later name rule masks legacy report and log credit without touching stored observations",async()=>{
  const report=result({source_id:ids[0]}), row={id:randomUUID(),report:{...report,credit:"HeilHitler"}};
  const read=(data,query)=>survey({async readSurvey(){return data}},{method:"GET",query});
  const clean={...row,report};
  assert.deepEqual(await read(row,{receipt:row.id}),clean);
  assert.deepEqual(await read({reports:[row]},{export:"json"}),{reports:[clean]});
  const events=[{id:row.id,credit:row.report.credit},{credit:"Orion88"}];
  for(const query of [{},{log:"all"}])
    assert.deepEqual(await read({events},query),{events:[{id:row.id},events[1]]});
  assert.equal(row.report.credit,"HeilHitler");
  assert.equal(events[0].credit,row.report.credit);
});

test("embedded PostgreSQL preserves v1 work and supports a growing all-sky campaign",async t=>{
  const db=new PGlite();
  t.after(()=>db.close());
  const first=async(sql,params=[])=>(await db.query("select "+sql+" as x",params)).rows[0].x;
  const store={
    read:()=>first("public.pah_mission_read_v1()"),
    replace:(v,r)=>first("public.pah_mission_replace_v1($1,$2)",[v,JSON.stringify(r)]),
    readSurvey:opts=>first("public.pah_survey_read_v2($1)",[JSON.stringify(opts)]),
    writeSurvey:p=>first("public.pah_survey_write_v2($1)",[JSON.stringify(p)]),
    ingest:(op,n,i=null)=>first("public.pah_survey_import_v2($1,$2,$3)",[op,n,i && JSON.stringify(i)])
  };
  const get=(query={})=>survey(store,{method:"GET",query});
  const leaderboard=()=>store.readSurvey({leaderboard:"all"});
  const candidates=()=>store.readSurvey({candidates:"all"});
  const post=body=>survey(store,{method:"POST",body});
  const old=body=>dispatch(store,{method:"POST",body});
  const reserve=()=>first("planets_at_home.reserve_page_v2()");
  const nextTick=async()=>{
    await db.exec("update planets_at_home.ingestion set last_attempt=now()-interval '31 minutes'");
    return reserve();
  };
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(readFileSync(new URL("../supabase.sql",import.meta.url),"utf8"));
  await db.exec("select set_config('request.headers',jsonb_build_object('x-planets-token',planets_at_home.issue_token())::text,false)");
  const c=claim(),slot=await old(c),receipt=await old(submit(c,slot));
  const pending=claim(),held=await old(pending);
  await db.exec(migration());
  await db.exec(migration());
  assert.deepEqual(await get({receipt:slot.id}),receipt);
  assert.deepEqual(await post(c),receipt);
  assert.deepEqual(await post(pending),held);
  await assert.rejects(post(claim(pending.agent)),refused(409));
  const baseline=await get();
  assert.equal(baseline.total,1139);
  assert.equal(baseline.active,1);
  assert.deepEqual((await candidates()).reports,[]);
  assert.deepEqual(await store.readSurvey({candidates:"all",offset:1}),{error:400});
  const initialBoard=await leaderboard();
  assert.equal(initialBoard.returned,1);
  assert.deepEqual(initialBoard.contributors,[]);
  assert.ok(Number.isFinite(Date.parse(initialBoard.asOf)));
  assert.equal(baseline.coverage.sampled,1);
  assert.equal(baseline.coverage.total,3072);
  assert.equal(baseline.coverage.queried,0);
  assert.equal(baseline.coverage.seedTargets,1139);
  assert.equal((await get({log:"active"})).count,1);
  await post({action:"release",key:pending.key});
  await assert.rejects(post(pending),refused(410));

  let ticket=await reserve();
  assert.ok(ticket);
  assert.equal(await reserve(),null);
  const items=[{source:"1234567",ra:45,dec:1},{source:"1234578",ra:45,dec:1}];
  const never=()=>assert.fail("invalid or consumed tickets must not fetch");
  assert.equal(await refill(store,randomUUID(),never),403);
  assert.equal(await refill(store,ticket,async page=>{
    assert.deepEqual(page,{cell:0,after:null,limit:64});
    assert.equal(await refill(store,ticket,never),403);
    return {targets:items,exhausted:false};
  }),204);
  assert.equal(await refill(store,ticket,never),403);
  let current=await get();
  assert.equal(current.coverage.queried,1);
  assert.equal(current.coverage.sampled,1);
  assert.equal(current.total,1141);
  assert.equal(current.coverage.archiveTargets,2);
  assert.equal(current.available,1140);
  assert.ok(current.coverage.lastImport.endsWith("Z"));
  const cell=await get({log:"all",cell:"0"});
  assert.equal(cell.count,2);
  assert.equal(cell.events[0].state,"open");
  assert.equal(current.coverage.lastOutcome,"complete");
  assert.ok(current.coverage.lastAttempt.endsWith("Z"));
  assert.equal(await reserve(),null,"a manual call cannot bypass the 30-minute guard");
  const a=claim(),b=claim();
  const response=await post(a);
  assert.equal(response.source_id,items[0].source);
  assert.deepEqual(await post(a),response);
  assert.notEqual((await post(b)).source_id,response.source_id);
  await assert.rejects(post(submit(a,slot)),refused(400));
  await assert.rejects(post({...submit(a,response),note:"not public"}),refused(400));
  const named=submit(a,response,"Insufficient coverage");
  named.report.credit="Night_Sky-3";
  const done=await post(named);
  assert.equal(done.report.credit,"Night_Sky-3");
  assert.deepEqual(await get({receipt:done.id}),done);
  assert.deepEqual(await post(named),done);
  assert.deepEqual((await leaderboard()).contributors,[{
    credit:"Night_Sky-3",reports:1,stars:1,visits:52,followups:0,latest:done.id,lastSubmitted:done.submitted
  }],"retrying a report cannot earn extra credit");
  await assert.rejects(post(submit(a,response,"Insufficient coverage")),refused(409));
  await assert.rejects(post({...named,report:{...named.report,credit:"Other"}}),refused(409));
  await assert.rejects(post(submit(a,response)),refused(409));
  current=await get();
  assert.equal(current.coverage.sampled,1);
  assert.equal(current.coverage.represented,2);
  assert.equal(current.coverage.screened,1);
  assert.equal(current.covered,2);
  assert.equal((await get({log:"all",q:response.source_id})).events[0].visits,52);
  assert.equal((await get({log:"recent",q:response.source_id})).events[0].credit,"Night_Sky-3");
  assert.equal(current.events.find(event=>event.id===done.id).credit,"Night_Sky-3");
  assert.ok(current.events.filter(e=>e.id!==done.id).every(e=>!Object.hasOwn(e,"credit")));

  // Changes to the selection filters or a duplicate during an import must never
  // create a second target or turn catalogue work into a measurement.
  await db.exec("update planets_at_home.tiles set pages=2 where cell<>0");
  ticket=await nextTick();
  const waitingJob="private_ESA-job";
  assert.equal(await refill(store,ticket,async page=>{
    assert.equal(page.after,items[1].source);
    return {job:waitingJob,delay:7200};
  }),202);
  assert.equal(await refill(store,ticket,never),403);
  const queued=await get();
  assert.equal(queued.coverage.lastOutcome,"queued");
  assert.equal(queued.coverage.queried,1);
  assert.equal(queued.total,1141);
  assert.ok(!JSON.stringify(queued).includes(waitingJob));
  assert.ok(Date.parse(queued.coverage.retryAfter)-Date.parse(queued.coverage.lastAttempt)>=7200000);
  assert.equal(await nextTick(),null,"honour a service delay beyond the minimum interval");
  await db.exec("update planets_at_home.ingestion set cooldown=null");
  ticket=await nextTick();
  assert.equal(await refill(store,ticket,async page=>{
    assert.deepEqual(page,{cell:0,job:waitingJob,after:items[1].source,limit:64});
    assert.equal((await store.ingest("defer",ticket,{job:"changed"})).error,400);
    assert.equal((await store.ingest("defer",ticket,{job:"../login"})).error,400);
    assert.equal(page.after,items[1].source);
    return {targets:items,exhausted:false}; // out-of-order page
  }),503);
  assert.equal(await first("(select cursor_id from planets_at_home.tiles where cell=0)"),items[1].source);
  assert.equal((await get()).total,1141);
  assert.equal(await reserve(),null);
  await db.exec("update planets_at_home.ingestion set cooldown=null; update planets_at_home.tiles set retry_at=null");
  ticket=await nextTick();
  assert.equal(await refill(store,ticket,async()=>({targets:[],exhausted:true})),204);
  assert.equal((await get()).coverage.exhausted,1);
  assert.equal((await get()).coverage.sampled,1);
  ticket=await nextTick();
  assert.equal(await refill(store,ticket,async()=>{throw new Error("archive down")}),503);
  assert.equal((await get()).coverage.queried,1);
  await db.exec("update planets_at_home.ingestion set cooldown=null");
  const seed=ids[0],seedCell=Number(BigInt(seed)>>51n);
  await db.query("update planets_at_home.tiles set pages=0, retry_at=null where cell=$1",[seedCell]);
  ticket=await nextTick();
  assert.equal(await refill(store,ticket,async()=>({targets:[{source:seed,ra:2,dec:3}],exhausted:false})),204);
  assert.equal((await get()).total,1141);
  assert.deepEqual(await get({receipt:slot.id}),receipt);

  // Expiry, independent recheck, duplicate return and aggregate counts.
  await db.exec("update planets_at_home.missions set started=1,expires=2 where released is null and submitted is null");
  await assert.rejects(post(b),refused(410));
  const d=claim(), star=await post(d), flag=submit(d,star,"Repeat for review");
  flag.report.credit="Night_Sky-3";
  Object.assign(flag.report.result,{period_days:2,epoch_day:1,duration_days:0.08,score:4,
    early_cycles:5,late_cycles:3,early_depth_mmag:9,late_depth_mmag:8,late_covered_cycles:3});
  const finder=await post(flag);
  const other=claim(), repeat=await post(other);
  assert.equal(repeat.source_id,star.source_id);
  assert.equal(repeat.purpose,"followup");
  assert.deepEqual((await candidates()).reports,[finder],"exclude unreturned checks");
  assert.notEqual((await post(claim(d.agent))).source_id,star.source_id);
  const before=await get();
  // Two installations can share one byline, including a recheck of the same star.
  const recheck=submit(other,repeat);
  recheck.report.credit="Night_Sky-3";
  const checked=await post(recheck);
  const raw=await candidates();
  assert.deepEqual(raw,{asOf:raw.asOf,reports:[finder,checked]});
  assert.ok(Number.isFinite(Date.parse(raw.asOf)));
  assert.deepEqual((await get({candidates:"all"})).reports,[finder,checked]);
  const after=await get();
  assert.equal(before.coverage.sampled,after.coverage.sampled);
  assert.equal(before.covered,after.covered);
  assert.equal(after.review,1);
  assert.equal((await get({log:"flag"})).count,1);
  const reportExport=await get({export:"json"});
  assert.equal(reportExport.reports.length,4);
  assert.deepEqual(reportExport.reports.find(r=>r.id===done.id),done);
  assert.ok(!Object.hasOwn(reportExport.reports.find(r=>r.id===slot.id).report,"credit"));
  const credited=reportExport.reports.filter(r=>r.id!==slot.id);
  assert.ok(credited.every(r=>r.report.credit==="Night_Sky-3"));
  assert.equal(reportExport.next,null);
  assert.equal((await get({export:"json",after:reportExport.reports[2].id})).reports.length,1);
  assert.doesNotMatch(JSON.stringify([current,receipt,reportExport,cell,after]),/"(?:signature|client|agent|key|ticket)"\s*:/);

  // Simulate a full first sweep and a deep backlog. More archive pages wait
  // until volunteers need work. The public log and export stay bounded.
  await db.exec(`
    update planets_at_home.tiles set pages=1,queried_at=now();
    insert into planets_at_home.targets(source,ra,dec)
      select (2000000000+i)::text,45,1 from generate_series(1,2050) i;
  `);
  assert.equal(await nextTick(),null);
  await db.exec("update planets_at_home.tiles set pages=0,queried_at=null,retry_at=null where cell=1637");
  for(let i=0;i<6;i++){
    ticket=await nextTick();
    assert.equal(await refill(store,ticket,async task=>{
      assert.equal(task.job,i?waitingJob:undefined);
      return {job:waitingJob};
    }),i<5?202:503);
  }
  assert.equal((await get()).coverage.lastOutcome,"failed");
  assert.equal(await nextTick(),null);
  await db.exec("update planets_at_home.ingestion set cooldown=null;update planets_at_home.tiles set retry_at=null");
  ticket=await nextTick();
  assert.equal(await refill(store,ticket,async()=>({blocked:true})),503);
  assert.equal((await get()).coverage.lastOutcome,"paused");
  assert.equal(await nextTick(),null);
  await db.exec("update planets_at_home.ingestion set last_outcome=null;update planets_at_home.tiles set retry_at=null");
  ticket=await nextTick();
  const sparse=await store.ingest("begin",ticket);
  assert.equal(sparse.limit,8);
  assert.equal(sparse.cell,1637);
  await db.exec("update planets_at_home.ingestion set until_time=now()-interval '5 seconds'");
  assert.equal(await reserve(),null);
  assert.equal((await store.ingest("finish",ticket,[])).error,409);
  assert.equal((await get()).coverage.queried,3071);
  assert.equal((await get()).coverage.markers.length,2000);
  await db.exec(`
    insert into planets_at_home.missions(id,signature,client,source,purpose,started,expires,submitted,report)
      select gen_random_uuid(),lpad(i::text,64,'0'),repeat('a',64),(2000000000+i)::text,
        'first',1,5,3,jsonb_build_object('source_id',(2000000000+i)::text,'credit','night_sky-3',
          'result',jsonb_build_object('verdict','No convincing signal','early_visits',50,'late_visits',30))
        from generate_series(1,501) i;
  `);
  const page1=await get({export:"json"});
  assert.equal(page1.reports.length,500);
  const page2=await get({export:"json",after:page1.next});
  assert.equal(page2.next,null);
  assert.equal(new Set([...page1.reports,...page2.reports].map(e=>e.id)).size,505);
  assert.deepEqual((await get({candidates:"all"})).reports,[finder,checked]);
  // All 501 synthetic reports share a timestamp, beyond a single export page.
  const board=await leaderboard();
  assert.equal(board.returned,505);
  assert.equal(board.contributors.length,2);
    const standings=await get({leaderboard:"all"});
    assert.equal(standings.named,504);
    assert.deepEqual(standings.contributors.map(r=>[r.credit,r.rank,r.reports]),
      [["night_sky-3",1,501],["Night_Sky-3",2,3]]);
  const latest=credited.sort((a,b)=>b.submitted.localeCompare(a.submitted)||a.id.localeCompare(b.id))[0];
  assert.deepEqual(board.contributors.find(row=>row.credit==="Night_Sky-3"),{
    credit:"Night_Sky-3",reports:3,stars:2,visits:236,followups:1,latest:latest.id,lastSubmitted:latest.submitted
  });
  assert.deepEqual(board.contributors.find(row=>row.credit==="night_sky-3"),{
    credit:"night_sky-3",reports:501,stars:501,visits:501*80,followups:0,
    latest:await first("(select id from planets_at_home.missions where submitted=3 order by id limit 1)"),
    lastSubmitted:new Date(3).toISOString()
  });
  assert.equal((await get()).events.length,32);
  assert.equal((await get({log:"recent",offset:"32"})).events.length,8);
  const addedRegion=after.coverage.cells.some(c=>c[0]===0 && c[3]>0)?0:1;
  assert.equal((await get()).coverage.sampled,after.coverage.sampled+addedRegion);

  // The SQL path counts starts, including releases, but never claim retries.
  await db.exec("update planets_at_home.missions set started=1 where started>1");
  const batchAgent=randomUUID();
  for (let i=0;i<5;i++) {
    const request=claim(batchAgent), mySlot=await post(request);
    assert.deepEqual(await post(request),mySlot);
    await assert.rejects(post(claim(batchAgent)),refused(409));
    if(i===4) await post(submit(request,mySlot));
    else await post({action:"release",key:request.key});
  }
  const sixth=claim(batchAgent);
  await assert.rejects(post(sixth),err=>refused(429)(err) && err.retryAfter===300);
  const batchPeer=claim();
  assert.equal((await post(batchPeer)).state,"assigned");
  await post({action:"release",key:batchPeer.key});
  await db.exec("update planets_at_home.missions set started=started-300000 where started>1");
  assert.equal((await post(sixth)).state,"assigned");
  await post({action:"release",key:sixth.key});

  // New assignments are rate limited even when several computers join.
  // Recovery and delivery of a previous assignment stay available.
  await db.exec("update planets_at_home.missions set started=1 where started>1");
  const limitRequest=claim(),leased=await post(limitRequest);
  for(let i=0;i<9;i++)await post(claim());
  await assert.rejects(post(claim()),refused(429));
  assert.deepEqual(await post(limitRequest),leased);
  assert.equal((await post(submit(limitRequest,leased))).state,"submitted");

  // No direct table access or RPC without the additional mission token.
  await db.exec("set role anon");
  assert.equal((await get()).coverage.seedTargets,1139);
  await assert.rejects(db.query("select * from planets_at_home.targets"));
  await db.exec("select set_config('request.headers','{}',false)");
  await assert.rejects(get(),/authorization required/);
  await assert.rejects(leaderboard(),/authorization required/);
  await assert.rejects(candidates(),/authorization required/);
  await assert.rejects(post(claim()),/authorization required/);
  await assert.rejects(store.ingest("begin",randomUUID()),/authorization required/);
});
