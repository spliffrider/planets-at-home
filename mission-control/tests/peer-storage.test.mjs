import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { clientHash, fingerprint, research } from "../lib/research.mjs";
import { peers } from "../lib/peers.mjs";

const load = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const client = () => clientHash(randomUUID());
const digest = () => fingerprint(randomUUID());
const claim = (credit, device = client()) => ({
  action: "claim", client: device, signature: digest(), ...(credit ? {credit} : {}),
});
const mine = ({client, signature}) => ({action: "mine", client, signature});
const release = lease => ({...mine(lease), action: "release"});
const submit = (lease, id, finding) => ({...mine(lease), action: "submit", id, finding});
const files = sectors => sectors.map(sector => ({sector, sha256: digest()}));
const reports = [0, 1, 2].map(n => ({
  source_id: String(6000000000000000001n + BigInt(n)), receipt: randomUUID(), tic: String(1200+n),
  method: "tess-window-v1", credit: "Tess_" + n, period_days: 4.2, epoch_btjd: 1500, duration_days: 0.1,
  training: files([1, 2]), checks: files([26, 27]).map(row => ({...row, covered: 3, dips: 2, median_ppt: 1.5})),
}));
const task = ({source_id, tic, training, checks}) => ({
  source_id, tic, training, checks: checks.map(({sector, sha256}) => ({sector, sha256})),
});
const finding = report => ({
  ...task(report), period_days: 3, epoch_btjd: 1502, duration_days: 0.125, concern: "alias",
  checks: task(report).checks.map(row => ({...row, covered: 3, dips: 1, median_ppt: -0.5})),
});
const negative = report => ({
  ...task(report), period_days: null, epoch_btjd: null, duration_days: null, concern: "coverage",
  checks: task(report).checks.map(row => ({...row, covered: 0, dips: 0, median_ppt: null})),
});

test("blind TESS rounds in embedded PostgreSQL", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const scalar = async (expr, args = []) => (await db.query("select " + expr + " as x", args)).rows[0].x;
  const rpc = name => data => scalar("public." + name + "($1)", [JSON.stringify(data)]);
  const write = rpc("pah_peer_v1"), read = rpc("pah_peer_read_v1");
  const writeResearch = rpc("pah_research_write_v1"), writePeerResearch = rpc("pah_peer_research_v1");
  const readResearch = rpc("pah_research_read_v1");
  const store = {writeResearch, writePeerResearch, readResearch, writePeer: write, readPeer: read};
  const submitResearch = (body, agent) => research(store, {
    method: "POST", body, headers: {"x-planets-installation": agent},
  });
  const snapshot = () => scalar("public.pah_mission_read_v1()");
  const auth = key => scalar("set_config('request.headers',$1,false)", [JSON.stringify({"x-planets-token": key})]);
  const migrate = () => db.exec(load("peer.sql"));
  const [legacy, fresh, later] = reports;
  const gaia = client(), owner = randomUUID(), replay = randomUUID();
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(load("supabase.sql"));
  await db.exec(load("research.sql"));
  for (const [i, report] of reports.entries()) {
    await db.query(`insert into planets_at_home.missions
      (id,signature,client,source,purpose,started,expires,submitted,report)
      values ($1,$2,$3,$4,'first',1,1000,2,$5)`, [report.receipt, digest(), gaia, report.source_id,
        JSON.stringify({source_id: report.source_id, credit: "Gaia_" + i})]);
  }
  const token = await scalar("planets_at_home.issue_token()");
  await auth(token);
  const before = await snapshot();
  const first = await writeResearch({id: fingerprint(legacy), report: legacy});
  const round = {research: first.id};
  await db.exec(load("peer.sql").replace(/commit;\s*$/i, "rollback;"));
  assert.equal(await scalar("to_regclass('planets_at_home.peer_reviews')"), null);
  await migrate();
  assert.equal((await read({})).open, 0, "submitting a report alone cannot recruit reviewers");
  for (const report of reports) {
    await db.query("insert into planets_at_home.peer_inputs values ($1,$2)", [report.source_id, fingerprint(report)]);
  }

  await t.test("only the guarded anon RPCs can access reviews and private owner hashes", async () => {
    for (const table of ["peer_reviews", "research_clients", "peer_inputs"]) {
      assert.equal(await scalar("(select relrowsecurity from pg_class where oid=$1::regclass)",
        ["planets_at_home." + table]), true);
    }
    const denied = {code: "42501"};
    for (const role of ["authenticated", "service_role", "anon"]) {
      await db.exec("set role " + role);
      for (const table of ["peer_reviews", "research_clients", "peer_inputs"]) {
        await assert.rejects(db.query("select * from planets_at_home." + table), denied);
        await assert.rejects(db.query("delete from planets_at_home." + table), denied);
      }
      for (const key of role === "anon" ? [undefined, digest()] : [token]) {
        await auth(key);
        await assert.rejects(read({}), denied);
        await assert.rejects(write(claim()), denied);
        await assert.rejects(writePeerResearch({}), denied);
      }
      await db.exec("reset role");
    }
    await db.exec("set role anon");
    await auth(token);
    assert.deepEqual(await read({}), {rounds: 1, open: 3, active: 0, submitted: 0, complete: 0, closed: []});
  });

  await t.test("invalid inputs, self-review and replayed owner attribution", async () => {
    for (const opts of [null, [], {id: first.id}, {research: 1}, {receipt: "bad"}, {...round, receipt: randomUUID()}]) {
      assert.deepEqual(await read(opts), {error: 400});
    }
    for (const opts of [{research: digest()}, {receipt: randomUUID()}]) assert.deepEqual(await read(opts), {error: 404});
    for (const bad of [null, [], {}, {...claim(), action: "unknown"}, {...claim(), raw: "private"},
      {...claim(), signature: randomUUID()}, {...claim(), client: null}, {...claim(), credit: null},
      claim("bad name"), {...mine(claim()), credit: "other"}]) {
      assert.deepEqual(await write(bad), {error: 400});
    }
    assert.deepEqual(await writePeerResearch({client: "bad", report: fresh, id: fingerprint(fresh)}), {error: 400});
    assert.deepEqual(await writePeerResearch({client: client(), ...first}), {error: 400});
    assert.deepEqual(await submitResearch(legacy, replay), {...first, status: "pending"});
    for (const c of [claim(undefined, gaia), claim("gAiA_0"), claim("TESS_0")]) {
      assert.deepEqual(await write(c), {state: "empty"});
    }
    const duplicate = await submitResearch({...legacy, period_days: 5}, owner);
    assert.deepEqual(await read({research: duplicate.id}), {error: 404});
    assert.deepEqual(await read(round), {active: 0, submitted: 0});
  });

  const a = claim("Sky_1", clientHash(replay)), b = claim(), c = claim("Sky_3");
  const slot = await write(a);
  const good = submit(a, slot.id, finding(legacy));
  await t.test("a blind lease is bound to the installation, name, key and ordered inputs", async () => {
    assert.deepEqual(slot, {state: "assigned", id: slot.id, expires: new Date(slot.expires).toISOString(),
      credit: "Sky_1", task: task(legacy)});
    assert.ok(Math.abs(Date.parse(slot.expires) - Date.now() - 3_600_000) < 10_000);
    assert.deepEqual(await write(a), slot);
    assert.deepEqual(await write(mine(a)), slot);
    assert.deepEqual(await read({receipt: slot.id}), {error: 404});
    assert.deepEqual(await write(claim("sky_1")), {state: "empty"});
    for (const conflict of [{...a, credit: "sky_1"}, {...a, client: client()}, {...mine(a), client: client()},
      {...release(a), client: client()}, {...good, client: client()}, {...good, id: randomUUID()}, claim("B", a.client)]) {
      assert.deepEqual(await write(conflict), {error: 409});
    }
    const f = good.finding;
    for (const mismatch of [{source_id: fresh.source_id}, {tic: fresh.tic}, {training: f.training.toReversed()},
      {training: files([1, 2])}, {checks: f.checks.toReversed()}, {checks: f.checks.slice(1)},
      {checks: [{...f.checks[0], sha256: digest()}, f.checks[1]]}]) {
      assert.deepEqual(await write({...good, finding: {...f, ...mismatch}}), {error: 409});
    }
    const check = changes => ({checks: [{...f.checks[0], ...changes}, f.checks[1]]});
    for (const bad of [{credit: "Extra"}, {concern: "free text"}, {period_days: null}, {epoch_btjd: null},
      {duration_days: 1}, {...negative(legacy), checks: f.checks}, check({raw: "private"}),
      check({dips: 4}), check({median_ppt: null}), check({covered: 1.5})]) {
      assert.deepEqual(await write({...good, finding: {...f, ...bad}}), {error: 400});
    }
    assert.deepEqual(await read(round), {active: 1, submitted: 0});
  });

  await t.test("release and timeout reopen seats without reviving old leases", async () => {
    const released = claim(), expired = claim();
    const [old, stale] = await Promise.all([write(released), write(expired)]);
    assert.deepEqual(await write(b), {state: "empty"});
    for (let i=0; i<2; i++) assert.deepEqual(await write(release(released)), {state: "released"});
    await db.exec("reset role");
    await db.query(`update planets_at_home.peer_reviews set started=now()-interval '61 minutes',
      expires=now()-interval '1 minute' where id=$1`, [stale.id]);
    await db.exec("set role anon");
    for (const [lease, held] of [[released, old], [expired, stale]]) {
      for (const payload of [lease, mine(lease), submit(lease, held.id, finding(legacy))]) {
        assert.deepEqual(await write(payload), {error: 410});
      }
      const retry = claim(undefined, lease.client);
      assert.equal((await write(retry)).state, "assigned");
      await write(release(retry));
    }
    assert.deepEqual(await read(round), {active: 1, submitted: 0});
  });

  const receipt = await write(good);
  await t.test("findings are frozen, replayable and hidden until three distinct returns", async () => {
    assert.deepEqual(receipt, {state: "submitted", id: slot.id, submitted: new Date(receipt.submitted).toISOString(),
      credit: a.credit, finding: good.finding});
    for (const retry of [a, mine(a), good]) assert.deepEqual(await write(retry), receipt);
    assert.deepEqual(await write({...good, finding: negative(legacy)}), {error: 409});
    assert.deepEqual(await write(release(a)), {error: 409});
    for (const duplicate of [claim("sKy_1"), claim(undefined, a.client)]) {
      assert.deepEqual(await write(duplicate), {state: "empty"});
    }
    const [second, third, extra] = await Promise.all([write(b), write(c), write(claim())]);
    assert.deepEqual(extra, {state: "empty"});
    assert.deepEqual(await read(round), {active: 2, submitted: 1});
    const no = await write(submit(b, second.id, negative(legacy)));
    assert.deepEqual(no, {state: "submitted", id: second.id, submitted: new Date(no.submitted).toISOString(),
      finding: negative(legacy)});
    assert.deepEqual(await read({receipt: no.id}), {active: 1, submitted: 2});
    const yes = await write(submit(c, third.id, finding(legacy)));
    const closed = {active: 0, submitted: 3, research: first.id, report: legacy,
      reviews: [receipt, no, yes].sort((a,b) => a.id.localeCompare(b.id))};
    await db.exec("reset role");
    await migrate();
    await db.exec("set role anon");
    for (const opts of [round, {receipt: no.id}, {receipt: yes.id}]) assert.deepEqual(await read(opts), closed);
    assert.deepEqual(await read({}), {rounds: 1, open: 0, active: 0, submitted: 3, complete: 1, closed: [first.id]});
    assert.deepEqual(await write(good), receipt);
    assert.deepEqual(await write(claim()), {state: "empty"});
    assert.deepEqual(await readResearch([first.id]), {rows: [first]});
    assert.deepEqual(await snapshot(), before);
  });

  await t.test("a new TESS author's private hash survives retries, with priority for partial rounds", async () => {
    const original = await submitResearch(fresh, owner);
    assert.deepEqual(await submitResearch(fresh, replay), original);
    assert.deepEqual(await write(claim(undefined, clientHash(owner))), {state: "empty"});
    await submitResearch(later, owner);
    const named = claim("Gaia_1");
    const active = await write(named);
    assert.deepEqual(active.task, task(later));
    const other = claim(undefined, clientHash(replay));
    assert.deepEqual((await write(other)).task, task(later));
    assert.deepEqual(await write(release(other)), {state: "released"});
    assert.deepEqual(await write(release(named)), {state: "released"});
    assert.deepEqual(await snapshot(), before);
  });

  await t.test("competing agents get at most three seats per source through the public handler", async () => {
    const post = body => peers(store, {method: "POST", body});
    const get = query => peers(store, {method: "GET", query});
    const requests = Array.from({length: 12}, () => ({action: "claim", agent: randomUUID(), key: randomUUID()}));
    await db.exec(`begin; reset role; update planets_at_home.peer_reviews set started=started-interval '10 minutes';
      set role anon`);
    try {
      // PGlite queues requests on one connection. Also verify the actual writer
      // lock is held until commit, which serializes decisions across sessions.
      const responses = await Promise.all(requests.map(post));
      assert.equal(await scalar(`exists(select from pg_locks l join pg_class c on l.relation=c.oid
        where c.relname='peer_reviews' and l.pid=pg_backend_pid() and l.granted and l.mode='ShareRowExclusiveLock')`), true);
      assert.equal(responses.filter(r => r.state==="empty").length, 6);
      assert.equal(new Set(responses.filter(r => r.state==="assigned").map(r => r.id)).size, 6);
      assert.deepEqual(await get({}), {rounds: 3, open: 0, active: 6, submitted: 3, complete: 1, closed: [first.id]});
      for (const r of [fresh, later]) {
        const seats = responses.flatMap((s, i) => s.task?.source_id===r.source_id ? [i] : []);
        assert.equal(seats.length, 3);
        for (const [j, i] of seats.entries()) {
          const {id, expires} = responses[i];
          assert.deepEqual(await post({...requests[i], action: "mine"}),
            {state: "assigned", id, expires, task: task(r), files: []});
          const result = await post({...requests[i], action: "submit", id, finding: j ? finding(r) : negative(r)});
          assert.equal(result.state, "submitted");
          const group = await get({receipt: id});
          if (j<2) assert.deepEqual(group, {state: "sealed", open: 0, active: 2-j, submitted: j+1});
          else {
            assert.equal(group.state, "complete");
            assert.equal(group.research, fingerprint(r));
            assert.equal(group.reviews.length, 3);
          }
        }
      }
      assert.equal((await get({})).complete, 3);
    } finally {
      await db.exec("rollback");
    }
  });

  await t.test("new starts are throttled, while retries and releases still work", async () => {
    await db.exec(`reset role; update planets_at_home.peer_reviews set started=started-interval '10 minutes';
      set role anon`);
    const device = client();
    for (let i=0; i<10; i++) {
      const lease = i < 5 ? claim(undefined, device) : claim();
      const entry = await write(lease);
      assert.equal(entry.state, "assigned");
      assert.deepEqual(await write(lease), entry);
      assert.deepEqual(await write(release(lease)), {state: "released"});
      if (i===4) assert.deepEqual(await write(claim(undefined, device)), {error: 429});
    }
    assert.deepEqual(await write(claim()), {error: 429});
    assert.deepEqual(await write(good), receipt);
  });
});
