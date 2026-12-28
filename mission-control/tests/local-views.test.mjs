import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { localDispatch } from "../lib/local-views.mjs";
import { dispatch, Invalid } from "../lib/queue.mjs";

const sky = JSON.parse(readFileSync(new URL("../public/sky.json", import.meta.url)));
const now = Date.UTC(2026, 11, 28);
const cellOf = id => Number(BigInt(id) >> 51n);

function fixture(rows = []) {
  let version = 0;
  const store = {
    async read() { return { rows: structuredClone(rows), version }; },
    async replace(v, next) {
      if (v !== version) return false;
      rows = next;
      version++;
      return true;
    },
  };
  return {
    store,
    get: query => localDispatch(store, { method: "GET", query }, () => now),
    post: body => localDispatch(store, { method: "POST", body }, () => now),
  };
}

function slot(source, delta, verdict) {
  const started = now - delta;
  return {
    source, started, expires: started + 60_000, id: randomUUID(), purpose: "first",
    client: "hidden client", signature: "hidden signature",
    ...(verdict ? {
      submitted: started + 1,
      report: { result: { verdict, period_days: null, early_visits: 32, late_visits: 23 } },
    } : {}),
  };
}

test("all seed cells start unqueried and unsearched, even with expired and released slots", async t => {
  t.mock.method(globalThis, "fetch", () => assert.fail("unexpected network activity"));
  const { get } = fixture([slot(sky[0][0], 80_000), { ...slot(sky[1][0], 100), released: now }]);
  const { total, available, events, coverage: c } = await get();
  assert.equal(available, sky.length);
  assert.equal(total, sky.length);
  assert.deepEqual(events, []);
  assert.equal(c.total, 3072);
  assert.equal(c.order, 4);
  assert.equal(c.seedTargets, sky.length);
  assert.equal(c.lastImport, null);
  for (const key of ["archiveTargets", "sampled", "queried", "exhausted", "screened", "represented"]) {
    assert.equal(c[key], 0);
  }
  assert.ok(c.cells.every(row => row[1] > 0 && row.slice(2).every(count => !count)));
  assert.equal(c.cells.reduce((n, row) => n + row[1], 0), sky.length);
  assert.deepEqual(c.markers, sky.map(point => [...point, "open"]));
});

test("insufficient coverage, repeat checks and active follow-ups count distinct sources and cells", async () => {
  const [a] = sky[0];
  const [b] = sky.find(([id]) => cellOf(id) !== cellOf(a));
  const { get } = fixture([
    slot(a, 1000, "Insufficient coverage"),
    slot(b, 600, "Repeat for review"),
    { ...slot(b, 200), purpose: "followup" },
  ]);
  const result = await get();
  const c = result.coverage;
  assert.equal(c.represented, 2);
  assert.equal(c.sampled, 1);
  assert.equal(c.screened, 1);
  assert.deepEqual(c.cells.find(r => r[0] === cellOf(a)).slice(2), [1, 0, 0, 0, false, false]);
  assert.deepEqual(c.cells.find(r => r[0] === cellOf(b)).slice(2), [1, 1, 1, 1, false, false]);
  assert.equal(c.markers.find(r => r[0] === a)[3], "done");
  assert.equal(c.markers.find(r => r[0] === b)[3], "active");
  assert.equal((await get({ log: "done" })).count, 1);
  assert.equal((await get({ log: "active" })).count, 1);
  assert.equal((await get({ log: "flag" })).count, 1);
  assert.equal((await get({ log: "open" })).count, sky.length - 2);
  assert.equal((await get({ log: "all", q: b })).count, 2);
  assert.doesNotMatch(JSON.stringify(result), /hidden client|hidden signature/);
  const completed = fixture([
    slot(b, 600, "Repeat for review"),
    { ...slot(b, 200, "No reliable repeat"), purpose: "followup" },
  ]);
  const final = await completed.get();
  assert.equal(final.returned, 2);
  assert.equal(final.covered, 1);
  assert.equal(final.coverage.screened, 1);
  assert.equal(final.coverage.markers.find(r => r[0] === b)[3], "flag");
});

test("the overview caps recent events but the log pages all events, cells and exact string IDs", async () => {
  const { get } = fixture(sky.slice(0, 41).map(([id], i) => slot(id, 500 - i, "No convincing signal")));
  const view = await get();
  assert.equal(view.events.length, 32);
  assert.equal(view.events[0].source_id, sky[40][0]);
  assert.equal(view.coverage.screened, 41);
  const page = await get({ log: "recent", offset: "8" });
  assert.equal(page.count, 41);
  assert.equal(page.offset, 8);
  assert.equal(page.events.length, 8);
  assert.deepEqual(page.events.map(e => [e.source_id, e.ra, e.dec]), sky.slice(25, 33).reverse());
  assert.equal((await get({ log: "recent", offset: "40" })).events.length, 1);
  const [source_id, ra, dec] = sky.at(-1);
  assert.equal((await get({ log: "recent", q: source_id })).count, 0);
  const cell = String(cellOf(source_id));
  assert.deepEqual((await get({ log: "all", q: source_id, cell })).events,
    [{ source_id, ra, dec, state: "open" }]);
  assert.equal((await get({ log: "all", cell })).count, sky.filter(([id]) => String(cellOf(id)) === cell).length);
  for (const query of [{ log: "bad" }, { q: "-2" }, { q: "9".repeat(20) }, { cell: "3072" },
                       { cell: "-1" }, { offset: "-1" }, { offset: "0.5" }]) {
    await assert.rejects(get({ log: "recent", ...query }), e => e instanceof Invalid && e.status === 400);
  }
});

test("local claims, submissions, receipts and exports keep their original protocol", async () => {
  const { store, post, get } = fixture();
  const key = randomUUID();
  const claim = await post({ action: "claim", key, agent: randomUUID() });
  assert.equal(claim.state, "assigned");
  assert.equal((await get()).active, 1);
  const report = {
    source_id: claim.source_id, release: claim.release, method: claim.method,
    first_g_obs_time: 1234, input_sha256: "f".repeat(64),
    result: { verdict: "No convincing signal", early_visits: 40, late_visits: 20,
      early_cycles: 0, late_cycles: 0, epoch_day: null, score: null,
      duration_days: null, period_days: null },
  };
  const receipt = await post({ action: "submit", key, report });
  assert.deepEqual(await get({ receipt: claim.id }), receipt);
  const query = { export: "json" };
  assert.deepEqual(await get(query), await dispatch(store, { method: "GET", query }, () => now));
});
