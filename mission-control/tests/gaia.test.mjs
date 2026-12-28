import assert from "node:assert/strict";
import test from "node:test";
import { fetchPage as requestPage } from "../lib/gaia.mjs";

const tap = "https://gea.esac.esa.int/tap-server/tap/async";
const job = "test-Test_42";
const location = tap + "/" + job;
const submitted = () => new Response(null, {status:303,headers:{location}});
const fetchPage = task => requestPage(task, async () => {});
function mockResult(t, handler) {
  const result = t.mock.fn(handler ?? (() => assert.fail("unexpected result")));
  let params;
  t.mock.method(globalThis, "fetch", (url, opts) => {
    assert.equal(opts.credentials, "omit");
    assert.equal(opts.cache, "no-store");
    assert.ok(opts.signal instanceof AbortSignal);
    if (url === tap) {
      assert.equal(opts.method, "POST");
      assert.equal(opts.redirect, "manual");
      params = opts.body;
      assert.equal(params.get("PHASE"), "RUN");
      return submitted();
    }
    assert.equal(opts.redirect, "error");
    if (url === location + "/phase") return new Response("COMPLETED");
    assert.equal(url, location + "/results/result");
    return result(params, opts);
  });
  return result;
}

const header = "source_id,ra,dec\n";
const csv = (body, headers = {}, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/csv", ...headers } });
const request = { cell: 4, limit: 2 };
const start = "9007199254740992";
const next = "9007199254740993";
const stop = "11258999068426240";

test("the first and last cells use exact half-open DR4 ranges and bounded queries", async t => {
  const calls = [];
  mockResult(t, async (searchParams, opts) => {
    assert.equal(searchParams.get("REQUEST"), "doQuery");
    assert.equal(searchParams.get("LANG"), "ADQL");
    assert.equal(searchParams.get("FORMAT"), "csv");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.cache, "no-store");
    assert.ok(opts.signal instanceof AbortSignal);
    calls.push([searchParams.get("QUERY"), searchParams.get("MAXREC")]);
    return csv(header);
  });
  const result = await fetchPage({ cell: 0 });
  assert.deepEqual(result, { targets: [], exhausted: true });
  await fetchPage({ cell: 3071, limit: 256 });
  const cuts = " AND phot_g_mean_mag BETWEEN 10 AND 15 AND phot_g_n_obs >= 600" +
    " AND phot_variable_best_class IS NULL ORDER BY source_id";
  assert.deepEqual(calls, [
    ["SELECT TOP 8 source_id,ra,dec FROM gaiadr4.gaia_source " +
     "WHERE source_id >= 0 AND source_id < 2251799813685248" + cuts, "9"],
    ["SELECT TOP 256 source_id,ra,dec FROM gaiadr4.gaia_source " +
     "WHERE source_id >= 6915277227827396608 AND source_id < 6917529027641081856" + cuts, "257"],
  ]);
});

test("adjacent 64-bit IDs, decimal coordinates, CSV quotes and a short page survive paging", async t => {
  const fetch = mockResult(t, async () =>
    csv('\uFEFF"source_id","ra","dec"\r\n"' + start + '","0","-90"\r\n' +
        next + ',1.02e-3,+90.0\r\n', { "content-type": "text/csv; charset=UTF-8" }));
  const page = await fetchPage(request);
  assert.deepEqual(page, { targets: [
    { source: start, ra: 0, dec: -90 }, { source: next, ra: 0.00102, dec: 90 },
  ], exhausted: false });
  fetch.mock.mockImplementation(async params => {
    const query = params.get("QUERY");
    assert.ok(query.includes("source_id > " + next + " AND source_id < " + stop));
    return csv(header + "9007199254740994,107.0,41\n");
  });
  const second = await fetchPage({ ...request, after: page.targets.at(-1).source });
  assert.deepEqual(second, { targets: [{ source: "9007199254740994", ra: 107, dec: 41 }],
    exhausted: false });
});

test("malformed cells, overlarge pages and foreign or rounded cursors never reach ESA", async t => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected fetch"));
  for (const cell of [-1, 3072, 0.1, "1", false, undefined]) {
    await assert.rejects(fetchPage({ cell }), RangeError);
  }
  for (const limit of [0, -1, 257, 1.1, "4", null, Infinity]) {
    await assert.rejects(fetchPage({ ...request, limit }), RangeError);
  }
  for (const after of ["1", stop, "", "0" + next, Number(next), next + " OR 1=1", next + "\n"]) {
    await assert.rejects(fetchPage({ ...request, after }), RangeError);
  }
  await assert.rejects(fetchPage({ ...request, signal: AbortSignal.abort() }), { name: "AbortError" });
  assert.equal(fetch.mock.callCount(), 0);
});

test("bad catalogue responses fail as a whole and never advance the cell", async t => {
  const fetch = mockResult(t);
  const good = next + ",123.4,-5.6\n";
  for (const text of [
    "", "source_id,ra,dec", "source_id,dec,ra\n", "<VOTABLE>\n", header + "\n",
    header + good.trim(), header + good + "QUERY_STATUS=OVERFLOW\n",
    header + good + good, header + good + start + ",1,1\n", header + stop + ",1,1\n",
    header + "9007199254740991,1,1\n", header + "9e15,1,1\n",
    header + good + "9007199254740994,0,0\n9007199254740995,0,0\n",
    ...["1", "1,2,3", "1,", ",0", "0x10,0", "NaN,1", "-1,1", "360,0", "1,90.01",
        "0,-91", "1,1e999", "\"1,2\",3", "1,\"2"].map(pair => header + next + "," + pair + "\n"),
  ]) {
    fetch.mock.mockImplementation(() => csv(text));
    await assert.rejects(fetchPage(request), /Invalid Gaia TAP page/);
  }
  fetch.mock.mockImplementation(() => csv(header + good));
  await assert.rejects(fetchPage({ ...request, after: next }), /Invalid Gaia TAP page/);
});

test("HTTP errors, truncated bodies, overflow, oversized data and invalid UTF-8 cannot end a scan", async t => {
  const fetch = mockResult(t);
  for (const response of [
    csv(header, {}, 206), csv(header, { "content-type": "text/html" }),
    csv(header, { "query-status": "OVERFLOW" }), csv(header, { "content-range": "bytes 0-16/50" }),
    csv(header, { "content-length": "500" }), csv(header, { "content-length": "100000" }),
    csv("x".repeat(65_537)), csv(new Uint8Array([0xFF, 0x0A])),
    csv(new ReadableStream({ start(controller) {
      controller.enqueue(new TextEncoder().encode(header));
      controller.error(new Error("Stream ended early"));
    } })),
  ]) {
    fetch.mock.mockImplementation(() => response);
    await assert.rejects(fetchPage(request));
  }
});

test("check the job once per tick and resume it without a second query", async t => {
  const calls = [], pauses = [];
  const responses = [submitted(), new Response("EXECUTING"), new Response("COMPLETED"),
    csv(header + start + ",1,2\n")];
  t.mock.method(globalThis, "fetch", url => {
    calls.push(url);
    return responses.shift();
  });
  const queued = await requestPage(request, async ms => pauses.push(ms));
  assert.deepEqual(queued, {job});
  assert.deepEqual(pauses, [12000]);
  const page = await requestPage({...request, ...queued}, () => assert.fail("resubmitted"));
  assert.equal(page.targets[0].source, start);
  assert.deepEqual(calls, [tap, location + "/phase", location + "/phase", location + "/results/result"]);
});

test("obey service delays at every stage and stop on access refusal", async t => {
  const replies = [];
  const mock = t.mock.method(globalThis, "fetch", () => replies.shift());
  const busy = (status, wait) => new Response(null, {status, headers:wait ? {"Retry-After":wait} : {}});
  for (const status of [401,403]) {
    replies.push(busy(status));
    assert.deepEqual(await fetchPage(request), {blocked:true});
  }
  replies.push(busy(503), busy(429, "86400"));
  assert.deepEqual(await fetchPage(request), {delay:3600});
  assert.deepEqual(await fetchPage(request), {delay:86400});
  const later = new Date(Date.now()+7200000).toUTCString();
  replies.push(busy(429, later));
  const result = await fetchPage({...request, job});
  assert.ok(result.delay >= 7198 && result.delay <= 7200);
  assert.equal(result.job, job);
  replies.push(new Response("COMPLETED"),busy(503));
  assert.deepEqual(await fetchPage({...request, job}), {job, delay:3600});
  assert.equal(mock.mock.callCount(), 7);
});

test("never follow a foreign job redirect or accept a failed query", async t => {
  const mock = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected request"));
  for (const bad of ["/elsewhere", "a?b", "..", "", "#fragment", "a/b", "x".repeat(101)]) {
    await assert.rejects(fetchPage({...request, job:bad}), /Invalid Gaia TAP page/);
  }
  assert.equal(mock.mock.callCount(), 0);
  for (const url of ["https://example.org/job", tap + "/../login", tap + "/123?x", tap + "x/123"]) {
    mock.mock.mockImplementation(() => new Response(null,{status:303,headers:{location:url}}));
    await assert.rejects(fetchPage(request), /Invalid Gaia TAP page/);
  }
  assert.equal(mock.mock.callCount(), 4);
  for (const state of ["ERROR","ABORTED","unknown"]) {
    mock.mock.mockImplementation(() => new Response(state));
    await assert.rejects(fetchPage({...request, job}), /Invalid Gaia TAP page/);
  }
});
