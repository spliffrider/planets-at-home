import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { ids, readOptions, survey } from "../lib/queue.mjs";
import { localDispatch } from "../lib/local-views.mjs";

const query = { leaderboard: "all" };
const request = { method: "GET", query };
const now = Date.UTC(2026, 11, 28);
const asOf = new Date(now).toISOString();
const read = data => survey({
  async readSurvey(opts) {
    assert.deepEqual(opts, query);
    return data;
  },
}, request);
const stats = (credit, reports) => ({
  credit, reports, stars: reports, visits: 50 * reports, followups: 0,
  latest: randomUUID(), lastSubmitted: asOf,
});

test("the leaderboard accepts only its exact read option", async () => {
  assert.deepEqual(readOptions(query), query);
  for (const bad of [{ leaderboard: "" }, { leaderboard: "top" }, { leaderboard: ["all"] },
    { ...query, q: "" }, { ...query, receipt: randomUUID() }, { ...query, log: "all" },
    { ...query, export: "json" }]) {
    assert.throws(() => readOptions(bad), err => err.status === 400);
    await assert.rejects(localDispatch({}, { method: "GET", query: bad }), err => err.status === 400);
  }
});

test("ranking filters before ties, keeps case distinct and only publishes allowed fields", async () => {
  const first = stats("Sky", 4), second = stats("sky", 4), third = stats("Aster", 2);
  const input = {
    asOf, returned: 50, signature: "private",
    contributors: [third, stats("N_4-Z-1", 15), second, stats("anonymous", 8),
      { ...first, rank: 29, client: "private", agent: "private" }, stats(null, 5)],
  };
  const original = structuredClone(input);
  assert.deepEqual(await read(input), {
    asOf, returned: 50, named: 10,
    contributors: [{ ...first, rank: 1 }, { ...second, rank: 1 }, { ...third, rank: 3 }],
  });
  assert.deepEqual(input, original);
});

test("empty ranks and unavailable aggregates are distinct", async () => {
  const board = { asOf, returned: 3, contributors: [] };
  assert.deepEqual(await read(board), { ...board, named: 0 });
  for (const bad of [{ events: [] }, { ...board, contributors: [stats("Sky", 4)] },
    { ...board, contributors: [{ ...stats("Sky", 2), latest: { client: "private" } }] }]) {
    await assert.rejects(read(bad), err => err.status === 503);
  }
});

test("the local ledger counts full history, individual stars, visits and follow-ups", async () => {
  function slot(index, credit, submitted, purpose = "first") {
    return {
      id: randomUUID(), source: ids[index], submitted, started: now - 1000, purpose,
      expires: now + 5000, signature: "private", client: "private",
      report: { credit, result: { verdict: "No convincing signal", early_visits: 30, late_visits: 20 } },
    };
  }
  const rows = Array.from({ length: 40 }, (_, i) => slot(i, "Sol", now - 100 + i));
  const a = slot(40, "Sol", now), b = slot(40, "Sol", now, "followup");
  b.report.result.early_visits = 37;
  rows.push(a, b, slot(41, undefined, now), slot(42, "Anonymous", now), slot(43, "Other", null),
    { ...slot(44, "Other", null), released: now }, { ...slot(45, "Other", null), expires: now - 1 });
  const store = { async read() { return { rows, version: 0 }; } };
  assert.deepEqual(await localDispatch(store, request, () => now), {
    asOf, named: 42, returned: 44,
    contributors: [{ rank: 1, credit: "Sol", reports: 42, stars: 41, visits: 2107, followups: 1,
      latest: [a.id, b.id].sort()[0], lastSubmitted: asOf }],
  });
});
