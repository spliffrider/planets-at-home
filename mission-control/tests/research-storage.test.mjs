import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { fingerprint, research } from "../lib/research.mjs";

const load = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const { report: reviewed } = JSON.parse(load("research/toi-2573.json"));
const sources = Array.from({length: 8}, (_, i) => ({
  receipt: randomUUID(), source_id: String(6000000000000000001n + BigInt(i)),
}));
sources[1] = {receipt: reviewed.receipt, source_id: reviewed.source_id};
const report = {
  ...sources[0], tic: "123456789", method: "tess-window-v1",
  period_days: 4.2, epoch_btjd: 1512.12345, duration_days: 0.125,
  training: [{sector: 1, sha256: fingerprint("early")}],
  checks: [{sector: 28, sha256: fingerprint("later"), covered: 3, dips: 1, median_ppt: -0.5},
    {sector: 29, sha256: fingerprint("gap"), covered: 0, dips: 0, median_ppt: null}],
};
const packet = report => ({id: fingerprint(report), report});
const payload = packet(report);

test("research receipts in embedded PostgreSQL", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const scalar = async (expr, args = []) => (await db.query("select " + expr + " as x", args)).rows[0].x;
  const read = ids => scalar("public.pah_research_read_v1($1)", [JSON.stringify(ids)]);
  const write = data => scalar("public.pah_research_write_v1($1)", [JSON.stringify(data)]);
  const denied = {code: "42501"};
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(load("supabase.sql"));
  // The final mission is still on loan. The others have private claim details
  // and a completed Gaia report that must survive this migration unchanged.
  for (const [i, source] of sources.entries()) {
    const finished = i < sources.length - 1;
    await db.query(`insert into planets_at_home.missions
      (id,signature,client,source,purpose,started,expires,submitted,report)
      values ($1,$2,$3,$4,'first',1,1000,$5,$6)`,
      [source.receipt, fingerprint(i), fingerprint("device" + i), source.source_id,
        finished ? 2 : null, finished ? JSON.stringify({
          source_id: source.source_id, release: "Gaia DR4", method: "gaia-g-v1",
        }) : null]);
  }
  const token = await scalar("planets_at_home.issue_token()");
  const auth = key => scalar("set_config('request.headers',$1,false)",
    [JSON.stringify({"x-planets-token": key})]);
  await auth(token);
  const snapshot = () => scalar("public.pah_mission_read_v1()");
  const original = await snapshot();
  const migrate = () => db.exec(load("research.sql"));
  await migrate();
  // An older result must survive reruns without consuming either rolling quota.
  const past = packet({...report, epoch_btjd: 1490});
  await db.query(`insert into planets_at_home.research(id,submitted,report)
    values ($1,now()-interval '6 minutes',$2)`, [past.id, JSON.stringify(past.report)]);

  await t.test("only anon can try the RPCs and both require the mission token", async () => {
    for (const role of ["authenticated", "service_role", "anon"]) {
      assert.equal(await scalar("has_table_privilege($1,'planets_at_home.research','SELECT,INSERT,UPDATE,DELETE')",
        [role]), false);
      await db.exec("set role " + role);
      await assert.rejects(db.query("select * from planets_at_home.research"), denied);
      await assert.rejects(db.query("delete from planets_at_home.research"), denied);
      if (role !== "anon") {
        await assert.rejects(read([]), denied);
        await assert.rejects(write(payload), denied);
      }
      await db.exec("reset role");
    }
    await db.exec("set role anon");
    for (const key of [undefined, fingerprint("wrong")]) {
      await auth(key);
      await assert.rejects(read([]), denied);
      await assert.rejects(write(payload), denied);
    }
    await auth(token);
    assert.deepEqual(await read([payload.id]), {rows: []});
  });

  await t.test("requires a submitted Gaia receipt for the exact text source ID", async () => {
    for (const changes of [{receipt: randomUUID()}, sources.at(-1)]) {
      assert.deepEqual(await write({...payload, report: {...report, ...changes}}), {error: 404});
    }
    assert.deepEqual(await write({...payload, report: {...report, source_id: sources[2].source_id}}),
      {error: 409});
    assert.deepEqual(await read([payload.id]), {rows: []});
  });

  await t.test("rejects malformed or oversized input without storing extra fields", async () => {
    for (const invalid of [null, [], {}, {...payload, id: "A".repeat(64)}, {...payload, report: null},
      {...payload, raw: "unexpected"}]) {
      assert.deepEqual(await write(invalid), {error: 400});
    }
    const check = changes => ({checks: [{...report.checks[0], ...changes}]});
    for (const changes of [
      {receipt: "invalid"}, {source_id: 123}, {method: "unknown"}, {tic: 1}, {tic: "0"},
      {period_days: "4"}, {epoch_btjd: null}, {duration_days: 0}, {credit: "@bad"},
      {private: "never return this"}, {training: {}}, {training: []}, {checks: null},
      {checks: Array(9).fill(report.checks[0])}, check({sector: 1}), check({sha256: "oops"}),
      check({dips: 4}), check({median_ppt: null}), check({raw: "unexpected"}),
    ]) {
      assert.deepEqual(await write({...payload, report: {...report, ...changes}}), {error: 400});
    }
    for (const invalid of [null, {}, "all", [null], [1], [payload.id, "bad"], Array(101).fill(payload.id)]) {
      assert.deepEqual(await read(invalid), {error: 400});
    }
    assert.deepEqual(await read([payload.id]), {rows: []});
  });

  const first = await write(payload);
  await t.test("preserves exact public fields and retry identity after migration replay", async () => {
    assert.deepEqual(first, {...payload, submitted: new Date(first.submitted).toISOString()});
    await db.exec("reset role");
    await migrate();
    await assert.rejects(db.query("delete from planets_at_home.missions where id=$1",
      [report.receipt]), {code: "23001", constraint: "research_receipt_fkey"});
    await db.exec("set role anon");
    assert.deepEqual(await write(payload), first);
    assert.deepEqual(await write({...payload, report: {...report, credit: "NewName"}}), {error: 409});
    assert.deepEqual(await read([]), {rows: []});
    assert.deepEqual(await read([fingerprint("absent"), payload.id, payload.id]), {rows: [first]});
  });

  await t.test("caps only new submissions per receipt and globally", async () => {
    const submission = i => packet(i === 5 ? reviewed : {
      ...report, ...sources[Math.floor(i / 5)], epoch_btjd: 1500 + i, credit: "Sky_7",
    });
    let second;
    for (let i = 1; i < 30; i++) {
      const data = submission(i);
      const saved = await write(data);
      assert.deepEqual(saved, {...data, submitted: new Date(saved.submitted).toISOString()});
      if (i === 1) second = saved;
      if (i === 4) {
        assert.deepEqual(await write(packet({...report, epoch_btjd: 1600})), {error: 429});
        assert.deepEqual(await write(payload), first);
      }
    }
    assert.deepEqual(await write(submission(30)), {error: 429});
    assert.deepEqual(await write(payload), first);
    assert.deepEqual(await read([payload.id, second.id, submission(30).id]), {rows: [first, second]});
    assert.deepEqual(await read(Array(100).fill(first.id)), {rows: [first]});
    assert.deepEqual((await read([past.id])).rows[0].report, past.report);
    assert.deepEqual(await snapshot(), original);
  });

  await t.test("the API can reproduce reviewed fingerprints after a JSONB round trip", async () => {
    const store = {writeResearch: write, readResearch: read};
    const pending = await research(store, {method: "POST", body: report});
    assert.deepEqual(pending, {...first, status: "pending"});
    const row = await research(store, {method: "POST", body: reviewed});
    assert.equal(row.status, "reviewed");
    assert.deepEqual(row.report, reviewed);
    assert.deepEqual(await research(store, {method: "GET"}), {rows: [row]});
  });
});
