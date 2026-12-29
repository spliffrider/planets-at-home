// Local preview only. Project the legacy queue's public fields onto the seed
// catalogue. Running a preview never contacts the archive or production.
import { readFileSync } from "node:fs";
import { dispatch, Invalid, publicLeaderboard, readOptions } from "./queue.mjs";

const sky = JSON.parse(readFileSync(new URL("../public/sky.json", import.meta.url)));
const coordinates = new Map(sky.map(([source, ra, dec]) => [source, { ra, dec }]));
const cellOf = source => Number(BigInt(source) >> 51n);
const status = event => event.state === "assigned" ? "active" :
  event.verdict === "Repeat for review" ? "flag" : "done";

function activity(events) {
  const active = new Set(), checked = new Set(), screened = new Set(), flagged = new Set();
  for (const event of events) {
    const source = event.source_id;
    if (event.state === "assigned") {
      active.add(source);
      continue;
    }
    checked.add(source);
    if (event.verdict !== "Insufficient coverage") screened.add(source);
    if (event.verdict === "Repeat for review") flagged.add(source);
  }
  return { active, checked, screened, flagged };
}

function coverage({ active, checked, screened, flagged }) {
  const regions = new Map();
  const markers = sky.map(([source, ra, dec]) => {
    const cell = cellOf(source);
    if (!regions.has(cell)) regions.set(cell, [cell, 0, 0, 0, 0, 0, false, false]);
    const counts = regions.get(cell);
    counts[1]++;
    if (checked.has(source)) counts[2]++;
    if (screened.has(source)) counts[3]++;
    if (active.has(source)) counts[4]++;
    if (flagged.has(source)) counts[5]++;
    const state = active.has(source) ? "active" : flagged.has(source) ? "flag" :
      checked.has(source) ? "done" : "open";
    return [source, ra, dec, state];
  });
  const cells = [...regions.values()].sort((a, b) => a[0] - b[0]);
  return {
    order: 4, total: 3072, queried: 0, exhausted: 0,
    represented: cells.filter(row => row[2]).length,
    sampled: cells.filter(row => row[3]).length,
    screened: screened.size, archiveTargets: 0, seedTargets: sky.length, lastImport: null,
    cells, markers,
  };
}

function logPage(events, { active, checked }, { log, q = "", cell, offset = "0" }) {
  if (!["recent", "all", "open", "active", "done", "flag"].includes(log) ||
      typeof q !== "string" || !/^[0-9]{0,19}$/.test(q) ||
      typeof offset !== "string" || !/^[0-9]+$/.test(offset) || !Number.isSafeInteger(Number(offset)) ||
      (cell !== undefined && (typeof cell !== "string" || !/^[0-9]{1,4}$/.test(cell) || Number(cell) >= 3072))) {
    throw new Invalid(400, "Invalid search log filter");
  }
  const matches = source => source.includes(q) && (cell === undefined || cellOf(source) === Number(cell));
  const entries = events.filter(event => matches(event.source_id) &&
    (log === "recent" || log === "all" || log === status(event)));
  if (log === "all" || log === "open") {
    for (const [source_id, ra, dec] of sky) {
      if (!active.has(source_id) && !checked.has(source_id) && matches(source_id)) {
        entries.push({ source_id, state: "open", ra, dec });
      }
    }
  }
  const start = Number(offset);
  return { events: entries.slice(start, start + 8), count: entries.length, offset: start };
}

// Mirror the database aggregation before slicing the overview to 32 events.
function leaderboard({ asOf, returned, events }) {
  const groups = new Map();
  for (const { state, credit, source_id, purpose, visits, submitted, id } of events) {
    if (state !== "submitted" || !credit) continue;
    if (!groups.has(credit)) {
      groups.set(credit, { credit, reports: 0, stars: new Set(), visits: 0, followups: 0,
        latest: id, lastSubmitted: submitted });
    }
    const group = groups.get(credit);
    group.reports++;
    group.stars.add(source_id);
    group.visits += visits;
    if (purpose === "followup") group.followups++;
    if (submitted > group.lastSubmitted || (submitted === group.lastSubmitted && id < group.latest)) {
      group.lastSubmitted = submitted;
      group.latest = id;
    }
  }
  const contributors = Array.from(groups.values(), row => ({ ...row, stars: row.stars.size }));
  return publicLeaderboard({ asOf, returned, contributors });
}

export async function localDispatch(store, request, clock = Date.now) {
  const { method, query = {} } = request;
  if (method === "GET" && Object.hasOwn(query, "candidates")) {
    readOptions(query);
    const { asOf, reports } = await dispatch(store, { method, query: { export: "json" } }, clock);
    const first = r => r.purpose === "first" && r.report.result.verdict === "Repeat for review";
    const sources = new Set(reports.filter(first).map(r => r.source_id));
    const cmp = (a,b) => a < b ? -1 : a > b ? 1 : 0;
    return { asOf, reports: reports
      .filter(r => first(r) || (r.purpose === "followup" && sources.has(r.source_id)))
      .sort((a,b) => cmp(a.source_id,b.source_id) || cmp(a.purpose,b.purpose) || cmp(a.id,b.id)) };
  }
  if (method === "GET" && Object.hasOwn(query, "leaderboard")) {
    readOptions(query);
    return leaderboard(await dispatch(store, { method }, clock));
  }
  const result = await dispatch(store, request, clock);
  if (method !== "GET" || query.receipt || query.export === "json") return result;
  const events = result.events.map(event => ({ ...event, ...coordinates.get(event.source_id) }));
  const counts = activity(events);
  if (query.log !== undefined) return logPage(events, counts, query);
  return { ...result, events: events.slice(0, 32), coverage: coverage(counts) };
}
