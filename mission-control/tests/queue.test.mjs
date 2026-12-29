import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { dispatch, ids, Invalid } from "../lib/queue.mjs";

const minute = 60_000;
const claim = (agent = randomUUID()) => ({ action: "claim", agent, key: randomUUID() });
const submit = (key, report) => ({ action: "submit", key, report });
const release = key => ({ action: "release", key });
const status = code => error => error instanceof Invalid && error.status === code;

// Each read takes an independent snapshot. Concurrent requests initially see
// the same version, and only the first writer can commit that version.
function fixture() {
  let now = Date.UTC(2026, 11, 1);
  const store = {
    rows: [], version: 0, conflicts: 0,
    async read() {
      return { rows: structuredClone(this.rows), version: this.version };
    },
    async replace(version, rows) {
      if (this.version !== version) {
        this.conflicts++;
        return false;
      }
      this.rows = structuredClone(rows);
      this.version++;
      return true;
    },
  };
  const run = request => dispatch(store, request, () => now);
  return {
    store,
    advance(ms) { now += ms; },
    get: query => run({ method: "GET", query }),
    post: body => run({ method: "POST", body }),
  };
}

function report(slot, changes = {}) {
  return {
    source_id: slot.source_id, release: "Gaia DR4", method: "gaia-g-v1",
    input_sha256: "a".repeat(64), first_g_obs_time: 1500,
    result: {
      verdict: "No convincing signal", early_visits: 40, late_visits: 20,
      early_cycles: 0, late_cycles: 0, score: null,
      period_days: null, epoch_day: null, duration_days: null, ...changes,
    },
  };
}

const trial = {
  verdict: "Repeat for review", period_days: 3, epoch_day: 0.6, duration_days: 0.12,
  early_cycles: 5, score: 4.7, early_depth_mmag: 16,
  late_cycles: 3, late_covered_cycles: 3, late_depth_mmag: 15,
};

test("a local byline belongs to one frozen report, not all work from that installation", async () => {
  const {post,get}=fixture();
  const a=claim(),s=await post(a);
  const body={action:"submit",key:a.key,report:{...report(s),credit:"Night_Sky-3"}};
  await assert.rejects(post({...body,report:{...report(s),credit:"bad name"}}),err=>err.status===400);
  const done=await post(body);
  assert.deepEqual(await post(body),done);
  assert.equal((await get({receipt:s.id})).report.credit,"Night_Sky-3");
  await assert.rejects(post({...body,report:report(s)}),err=>err.status===409);
  const b={...claim(),agent:a.agent},next=await post(b);
  await post({action:"submit",key:b.key,report:report(next)});
  const rows=(await get({})).events;
  assert.equal(rows.find(e=>e.id===s.id).credit,"Night_Sky-3");
  assert.ok(!Object.hasOwn(rows.find(e=>e.id===next.id),"credit"));
});

test("racing volunteers get distinct sources and a retry observes the winning claim", async () => {
  const { store, post, get } = fixture();
  const requests = [claim(), claim(), claim()];
  const [a, b, c, retry] = await Promise.all([...requests, requests[0]].map(post));
  assert.ok(store.conflicts > 0);
  assert.deepEqual(retry, a);
  assert.equal(store.version, 3);
  assert.equal(store.rows.length, 3);
  assert.equal(new Set([a.source_id, b.source_id, c.source_id]).size, 3);
  assert.equal(new Set([a.id, b.id, c.id]).size, 3);
  const overview = await get();
  assert.equal(overview.active, 3);
  assert.equal(overview.agents, 3);
  assert.equal(overview.available, ids.length - 3);
});

test("one installation can finish five sequential searches in a rolling five minutes", async () => {
  const {post, advance, store} = fixture();
  const agent = randomUUID();
  let first, receipt;
  for (let i=0; i<5; i++) {
    const request = claim(agent);
    const slot = await post(request);
    assert.deepEqual(await post(request), slot);
    await assert.rejects(post(claim(agent)), status(409));
    const done = await post(submit(request.key, report(slot)));
    if (!i) { first = request; receipt = done; }
    if (i<4) advance(minute);
  }
  const next = claim(agent);
  advance(minute-1);
  await assert.rejects(post(next), err => status(429)(err) && err.retryAfter === 300);
  assert.deepEqual(await post(first), receipt);
  assert.equal(store.rows.length, 5);
  advance(1);
  assert.equal((await post(next)).state, "assigned");
  await post(release(next.key));
  await assert.rejects(post(claim(agent)), status(429));
});

test("limit bursts across volunteers without blocking receipts or claim recovery", async () => {
  const {post, advance} = fixture();
  const agent = randomUUID();
  for(let i=0;i<5;i++) {
    const req = claim(agent);
    await post(req);
    await post(release(req.key));
  }
  await assert.rejects(post(claim(agent)), status(429));
  const pending = claim(), slot = await post(pending);
  for(let i=0;i<4;i++) await post(claim());
  await assert.rejects(post(claim()), status(429));
  assert.deepEqual(await post(pending), slot);
  assert.equal((await post(submit(pending.key, report(slot)))).state, "submitted");
  for(let batch=0;batch<2;batch++){
    advance(minute);
    for(let i=0;i<10;i++) await post(claim());
  }
  advance(minute);
  await assert.rejects(post(claim()), status(429));
  advance(2 * minute);
  assert.equal((await post(claim(agent))).state, "assigned");
});

test("two agents racing for the very last star get one lease and one empty response", async () => {
  const { store, post, get } = fixture();
  const started = Date.UTC(2026, 10, 1);
  store.rows = ids.slice(1).map(source => ({
    id: randomUUID(), source, started, submitted: started + minute,
    purpose: "first", report: report({ source_id: source }),
  }));
  const requests = [claim(), claim()];
  const results = await Promise.all(requests.map(post));
  const winner = results.findIndex(r => r.state === "assigned");
  assert.ok(winner >= 0);
  assert.ok(store.conflicts > 0);
  assert.equal(results[winner].source_id, ids[0]);
  assert.deepEqual(results[1 - winner], { state: "empty" });
  assert.equal((await get()).active, 1);
  await post(submit(requests[winner].key, report(results[winner])));
  assert.deepEqual(await post(requests[1 - winner]), { state: "empty" });
  assert.equal((await get()).covered, ids.length);
});

test("one installation cannot reserve another slot or transfer its claim", async () => {
  const { post, get } = fixture();
  const request = claim();
  const slot = await post(request);
  await assert.rejects(post(claim(request.agent)), status(409));
  await assert.rejects(post({ ...request, agent: randomUUID() }), status(409));
  await assert.rejects(post({ ...request, agent: request.key }), status(400));
  await assert.rejects(post({ ...request, key: "not-a-uuid" }), status(400));
  for (const publicOrWrongKey of [slot.id, request.agent, randomUUID()]) {
    await assert.rejects(post(submit(publicOrWrongKey, report(slot))), status(410));
    await assert.rejects(post(release(publicOrWrongKey)), status(410));
  }
  await assert.rejects(get({ receipt: slot.id }), status(404));
  assert.deepEqual(await post(request), slot);
});

test("expiration and duplicate releases free work without creating a result", async () => {
  const { get, post, advance } = fixture();
  const first = claim();
  const slot = await post(first);
  assert.equal(Date.parse(slot.expires) - Date.parse(slot.started), 30 * minute);
  advance(30 * minute);
  await assert.rejects(post(first), status(410));
  await assert.rejects(post(submit(first.key, report(slot))), status(410));
  assert.equal((await get()).available, ids.length);
  const next = claim(first.agent);
  const replacement = await post(next);
  assert.notEqual(replacement.id, slot.id);
  assert.deepEqual(await post(release(next.key)), { state: "released" });
  assert.deepEqual(await post(release(next.key)), { state: "released" });
  await assert.rejects(post(next), status(410));
  await assert.rejects(post(submit(next.key, report(replacement))), status(410));
  assert.deepEqual((await get()).events, []);
  assert.deepEqual((await get({ export: "json" })).reports, []);
});

test("competing submissions freeze one report and same-key replays return its receipt", async () => {
  const { post, get, advance, store } = fixture();
  const request = claim();
  const slot = await post(request);
  const candidates = [submit(request.key, report(slot)), submit(request.key, report(slot, trial))];
  const race = await Promise.allSettled(candidates.map(post));
  assert.ok(store.conflicts > 0);
  assert.equal(race.filter(r => r.status === "fulfilled").length, 1);
  const winner = race.findIndex(r => r.status === "fulfilled");
  const receipt = race[winner].value;
  assert.ok(status(409)(race[1 - winner].reason));
  const retry = await post(structuredClone(candidates[winner]));
  assert.deepEqual(retry, receipt);
  await assert.rejects(post(candidates[1 - winner]), status(409));
  await assert.rejects(post(release(request.key)), status(409));
  advance(2 * 24 * 60 * minute);
  assert.deepEqual(await post(request), receipt);
  assert.deepEqual(await get({ receipt: slot.id }), receipt);
  assert.equal((await get()).returned, 1);
});

test("an exhausted catalog returns empty without creating a reservation", async () => {
  const { store, post, get } = fixture();
  const started = Date.UTC(2026, 10, 1);
  store.rows = ids.map(source => ({
    id: randomUUID(), source, started, submitted: started + minute,
    purpose: "first", report: report({ source_id: source }),
  }));
  assert.deepEqual(await post(claim()), { state: "empty" });
  assert.equal(store.version, 0);
  assert.equal((await get()).available, 0);
});

test("a repeat needs a different installation and only one follow-up can be active", async () => {
  const { post, get } = fixture();
  const first = claim();
  const slot = await post(first);
  await post(submit(first.key, report(slot, trial)));
  const own = await post(claim(first.agent));
  assert.equal(own.purpose, "first");
  assert.notEqual(own.source_id, slot.source_id);
  const others = [claim(), claim()];
  const slots = await Promise.all(others.map(post));
  assert.equal(slots.filter(s => s.purpose === "followup").length, 1);
  const index = slots.findIndex(s => s.purpose === "followup");
  assert.equal(slots[index].source_id, slot.source_id);
  await post(release(others[index].key));
  const replacement = claim();
  const next = await post(replacement);
  assert.equal(next.purpose, "followup");
  assert.equal(next.source_id, slot.source_id);
  const negative = { ...trial, verdict: "No reliable repeat", late_cycles: 0, late_depth_mmag: -1 };
  await post(submit(replacement.key, report(next, negative)));
  assert.equal((await post(claim())).purpose, "first");
  const summary = await get();
  assert.equal(summary.returned, 2);
  assert.equal(summary.covered, 1);
  assert.equal(summary.review, 1);
});

test("reject wrong identity, free text, invalid counts and unsupported conclusions", async () => {
  const { post, get } = fixture();
  const request = claim();
  const slot = await post(request);
  const valid = report(slot);
  const invalid = [
    { ...valid, source_id: "42" }, { ...valid, method: "other" },
    { ...valid, release: "other" }, { ...valid, input_sha256: "missing" },
    { ...valid, note: "private" }, report(slot, { note: "private" }),
    report(slot, { early_visits: 39.5 }), report(slot, { late_visits: 8 }),
    report(slot, { verdict: "Planet confirmed" }), report(slot, { score: 1 }),
    report(slot, { ...trial, early_cycles: 2 }), report(slot, { ...trial, late_cycles: 1 }),
    report(slot, { ...trial, duration_days: .5 }), report(slot, { ...trial, late_depth_mmag: 100 }),
  ];
  for (const value of invalid) {
    await assert.rejects(post(submit(request.key, value)), status(400));
  }
  assert.equal((await get()).returned, 0);
  assert.deepEqual(await post(request), slot);
});

test("too few visits and too few later cycles both remain inconclusive", async () => {
  const { post, get } = fixture();
  const sparse = { verdict: "Insufficient coverage", early_visits: 25, late_visits: 10 };
  const partial = { ...trial, verdict: sparse.verdict, late_covered_cycles: 1, late_cycles: 1 };
  delete partial.late_depth_mmag;
  for (const values of [sparse, partial]) {
    const request = claim();
    const slot = await post(request);
    await post(submit(request.key, report(slot, values)));
  }
  const summary = await get();
  assert.equal(summary.review, 0);
  assert.equal(summary.returned, 2);
  assert.ok(summary.events.every(e => e.verdict === sparse.verdict));
});

test("public views and export omit installation and lease identifiers and their digests", async () => {
  const { post, get, store } = fixture();
  const first = claim(), second = claim();
  const slot = await post(first);
  const receipt = await post(submit(first.key, report(slot)));
  const active = await post(second);
  const exported = await get({ export: "json" });
  assert.deepEqual(exported.reports, [receipt]);
  assert.deepEqual(await get({ receipt: slot.id }), receipt);
  assert.deepEqual(receipt.report, report(slot));
  const publicData = JSON.stringify([slot, active, receipt, exported, await get()]);
  assert.doesNotMatch(publicData, /"(?:signature|client|agent|key)"\s*:/);
  for (const request of [first, second]) {
    for (const [prefix, secret] of [["lease", request.key], ["installation", request.agent]]) {
      assert.ok(!JSON.stringify(store.rows).includes(secret));
      assert.ok(!publicData.includes(secret));
      const digest = createHash("sha256").update(prefix + ":" + secret).digest("hex");
      assert.ok(!publicData.includes(digest));
    }
  }
});
