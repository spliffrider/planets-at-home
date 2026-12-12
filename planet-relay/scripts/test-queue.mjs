// After npm run build, run node scripts/test-queue.mjs. No server or volunteer account needed.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Miniflare } from "miniflare";

const root = resolve(import.meta.dirname, "..");
const server = resolve(root, "dist/server");
const config = JSON.parse(readFileSync(resolve(server, "wrangler.json"), "utf8"));
const chunks = readdirSync(server, { recursive: true }).filter(p => p.endsWith(".js") && p !== config.main);

// Use only the bundled modules and compatibility settings. Do not load Wrangler's
// bindings, credentials or state. Disable both the Request.cf lookup and worker egress.
const mf = new Miniflare({
  host: "127.0.0.1", port: 0, cf: false, d1Databases: ["DB"], d1Persist: false,
  outboundService: () => new Response(null, { status: 403 }),
  compatibilityDate: config.compatibility_date, compatibilityFlags: config.compatibility_flags,
  modulesRoot: server,
  modules: [config.main, ...chunks].map(p => ({ type: "ESModule", path: resolve(server, p) })),
});

async function migrate(db) {
  const dir = resolve(root, "drizzle");
  for (const file of readdirSync(dir).filter(p => p.endsWith(".sql")).sort()) {
    const sql = readFileSync(resolve(dir, file), "utf8");
    const statements = sql.split("--> statement-breakpoint").map(s => s.trim()).filter(Boolean);
    await db.batch(statements.map(s => db.prepare(s)));
  }
}

const hash = data => createHash("sha256").update(data).digest("hex");
const secrets = new Set();
function newKey() {
  const key = randomUUID();
  secrets.add(key);
  secrets.add(hash(key));
  return key;
}

async function api(path, body, status = 200) {
  assert.match(path, /^\/api\/queue(?:\?|$)/);
  const response = await mf.dispatchFetch("http://127.0.0.1" + path, {
    redirect: "manual",
    ...(body && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
  });
  const text = await response.text();
  for (const secret of secrets) assert.ok(!text.includes(secret), "Leaked assignment key or digest");
  assert.doesNotMatch(text, /"(?:key|key_?hash)"\s*:/i);
  assert.equal(response.status, status, path + " returned " + response.status + " instead of " + status);
  return path.includes("?packet=") ? text : JSON.parse(text);
}

const coverage = () => api("/api/queue?coverage=1");
const claim = (request, status) => api("/api/queue?action=claim", request, status);
const check = (finding, status) => api("/api/queue?action=check", finding, status);
const submit = (finding, status) => api("/api/queue?action=submit", finding, status);
const entry = async dataset => (await coverage()).entries.find(e => e.dataset === dataset);
const finding = (key, dataset, outcome = "insufficient_data") =>
  ({ key, dataset, outcome, period: null, evidence: "Isolated checkout test with a simulated finding." });

async function verify(db) {
  const initial = await coverage();
  assert.ok(initial.entries.length >= 3, "This test needs three survey packets");
  assert.equal(initial.first + initial.repeat, initial.entries.length);
  assert.equal(initial.screened, initial.repeat);
  assert.equal(initial.submitted, 0);
  if (!initial.first) assert.equal((await claim({ key: newKey() })).state, "empty");
  if (!initial.repeat) assert.equal((await claim({ key: newKey(), mode: "repeat" })).state, "empty");

  // Race three volunteers and a duplicate request. Either catalog type can supply the work.
  const requests = initial.entries.slice(0, 3).map(e => ({
    key: newKey(), ...(e.status === "repeat" && { mode: "repeat" }),
  }));
  const [a, b, c, retry] = await Promise.all([...requests, requests[0]].map(r => claim(r)));
  assert.deepEqual(retry, a);
  assert.deepEqual(await claim(requests[0]), a);
  const active = await coverage();
  assert.equal(active.active, 3);
  assert.equal(active.entries.flatMap(e => e.history).length, 3);
  assert.equal(new Set([a.dataset, b.dataset, c.dataset]).size, 3);
  for (const task of [a, b, c]) {
    assert.equal(task.state, "assigned");
    assert.equal(task.purpose, initial.entries.find(e => e.dataset === task.dataset).status);
    assert.match(task.checkout, /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i);
    const row = active.entries.find(e => e.dataset === task.dataset);
    assert.equal(row.status, "active");
    assert.equal(row.history[0].state, "active");
    assert.equal(row.history[0].id, task.checkout);
    assert.equal(row.history[0].expires, Date.parse(task.expires));
    assert.ok(row.history[0].started < row.history[0].expires);
    assert.equal(hash(await api(task.csv)), task.sha256);
  }

  // Move both sides of one lease into the past without sleeping or changing the system clock.
  await db.batch([
    db.prepare("UPDATE survey_reviews SET expires=expires-86400000 WHERE id=?").bind(a.checkout),
    db.prepare("UPDATE survey_checkouts SET started=started-86400000, expires=expires-86400000 WHERE id=?").bind(a.checkout),
  ]);
  const expired = await entry(a.dataset);
  assert.equal(expired.status, a.purpose);
  assert.equal(expired.history[0].state, "expired");
  await claim(requests[0], 410);
  const replacement = { ...requests[0], key: newKey(), method: "box-search-v1" };
  const fresh = await claim(replacement);
  assert.equal(fresh.dataset, a.dataset);
  assert.notEqual(fresh.checkout, a.checkout);
  await claim(requests[0], 410);
  await submit(finding(requests[0].key, a.dataset), 410);
  await check(finding(fresh.checkout, a.dataset), 410); // public ID cannot authorize a review

  const frozen = finding(replacement.key, a.dataset);
  const result = await check(frozen);
  assert.equal(result.followup, true);
  assert.deepEqual(await check(frozen), result);
  await submit({ ...frozen, evidence: "Changed after verification" }, 409);
  const receipt = await submit(frozen);
  assert.deepEqual(receipt.check, result);
  assert.equal(receipt.record.method, replacement.method);
  assert.equal(receipt.record.earlySha256, fresh.sha256);
  assert.equal(receipt.record.seriesSha256, expired.seriesSha256);
  assert.deepEqual(await submit(frozen), receipt);
  assert.deepEqual(await api(receipt.receipt), receipt);
  assert.equal((await claim(replacement)).receipt, receipt.receipt);
  const pending = await entry(a.dataset);
  assert.equal(pending.status, "followup");
  assert.equal(pending.receipts, 1);
  assert.deepEqual(pending.history.map(h => h.state).sort(), ["expired", "submitted"]);
  assert.equal((await coverage()).screened, initial.screened, "Insufficient data is not a completed screen");

  const next = newKey();
  const followup = await claim({ key: next });
  assert.equal(followup.dataset, a.dataset);
  assert.equal(followup.purpose, "followup");
  assert.equal(followup.pass, 2);
  const second = finding(next, a.dataset);
  await check(second);
  await submit(second);
  assert.equal((await entry(a.dataset)).status, "review");

  const negative = finding(requests[1].key, b.dataset, "no_candidate");
  const verdict = await check(negative);
  await submit(negative);
  assert.equal((await entry(b.dataset)).status, verdict.followup ? "followup" : "done");
  assert.equal((await coverage()).submitted, 3);

  // Simulate a changed series while the third checkout is active.
  await db.prepare("UPDATE survey_checkouts SET series_sha256=? WHERE id=?").bind(hash("changed"), c.checkout).run();
  assert.equal((await entry(c.dataset)).status, "blocked");
  await check(finding(requests[2].key, c.dataset), 409);
  console.log(`Queue checks passed in isolated D1 (${initial.first} fresh, ${initial.repeat} repeat packets).`);
}

try {
  const db = await mf.getD1Database("DB");
  await migrate(db);
  await verify(db);
} finally {
  await mf.dispose();
}
