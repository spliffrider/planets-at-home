import assert from "node:assert/strict";
import test from "node:test";
import { fetchPage } from "../lib/gaia.mjs";

const header = "source_id,ra,dec\n";
const csv = (body, headers = {}, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/csv", ...headers } });
const request = { cell: 4, limit: 2 };
const start = "9007199254740992";
const next = "9007199254740993";
const stop = "11258999068426240";

test("the first and last cells use exact half-open DR4 ranges and bounded queries", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    const { origin, pathname, searchParams } = new URL(url);
    assert.equal(origin + pathname, "https://gea.esac.esa.int/tap-server/tap/sync");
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
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    csv('\uFEFF"source_id","ra","dec"\r\n"' + start + '","0","-90"\r\n' +
        next + ',1.02e-3,+90.0\r\n', { "content-type": "text/csv; charset=UTF-8" }));
  const page = await fetchPage(request);
  assert.deepEqual(page, { targets: [
    { source: start, ra: 0, dec: -90 }, { source: next, ra: 0.00102, dec: 90 },
  ], exhausted: false });
  fetch.mock.mockImplementation(async url => {
    const query = new URL(url).searchParams.get("QUERY");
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
  const fetch = t.mock.method(globalThis, "fetch");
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
  const fetch = t.mock.method(globalThis, "fetch");
  for (const response of [
    csv(header, {}, 503), csv(header, {}, 206), csv(header, { "content-type": "text/html" }),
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
