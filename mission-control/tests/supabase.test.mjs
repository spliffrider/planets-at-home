import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import { dispatch } from "../lib/queue.mjs";
import { supabaseStore } from "../lib/supabase.mjs";
import mission from "../api/mission.js";

const origin = "https://mock-project.supabase.co";
const secret = {
  publishableKey: "sb_publishable_" + randomBytes(20).toString("base64url"),
  token: randomBytes(32).toString("hex"),
};

test("the public claim endpoint gives a five-minute retry delay only for queue throttling", async t => {
  const env = {
    MISSION_SUPABASE_URL: origin,
    MISSION_SUPABASE_PUBLISHABLE_KEY: secret.publishableKey,
    MISSION_DB_TOKEN: secret.token,
  };
  for (const [k,v] of Object.entries(env)) {
    const saved=process.env[k];
    t.after(()=>{ if(saved===undefined)delete process.env[k]; else process.env[k]=saved; });
    process.env[k]=v;
  }
  let code;
  t.mock.method(globalThis,"fetch",async()=>Response.json({error:code}));
  const req={method:"POST",headers:{"content-type":"application/json"},
    body:{action:"claim",agent:randomUUID(),key:randomUUID()}};
  for (code of [429,409]) {
    const headers=new Headers();
    const res={setHeader:(k,v)=>headers.set(k,v),status(s){this.code=s;return this;},
      end(json){this.body=JSON.parse(json);}};
    await mission(req,res);
    assert.equal(res.code,code);
    assert.equal(headers.get("Retry-After"),code===429?"300":null);
    assert.deepEqual(Object.keys(res.body),["error"]);
  }
});

function fakeProject(t) {
  let version = 0, rows = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.method, "POST");
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.headers.apikey, secret.publishableKey);
    assert.equal(options.headers["x-planets-token"], secret.token);
    assert.equal(options.headers["Content-Type"], "application/json");
    for (const value of Object.values(secret)) {
      assert.ok(!url.includes(value));
      assert.ok(!options.body.includes(value));
    }
    const body = JSON.parse(options.body);
    if (url === origin + "/rest/v1/rpc/pah_mission_read_v1") {
      assert.deepEqual(body, {});
      return Response.json({ version, rows });
    }
    assert.equal(url, origin + "/rest/v1/rpc/pah_mission_replace_v1");
    assert.deepEqual(Object.keys(body).sort(), ["expected_version", "items"]);
    if (body.expected_version !== version) return Response.json(false);
    rows = body.items;
    version++;
    return Response.json(true);
  });
  return supabaseStore(origin + "/", secret);
}

test("read and replace preserve nested nulls, big string IDs and reject stale versions", async t => {
  const store = fakeProject(t);
  const a = await store.read(), b = await store.read();
  assert.deepEqual(a, { version: 0, rows: [] });
  a.rows.push({ id: randomUUID(), source: "9007199254740993", report: { result: { score: null } } });
  assert.equal(await store.replace(a.version, a.rows), true);
  assert.equal(await store.replace(b.version, b.rows), false);
  assert.deepEqual(await store.read(), { version: 1, rows: a.rows });
});

test("queue dispatch can reserve, submit and retrieve the original structured receipt", async t => {
  const store = fakeProject(t);
  const key = randomUUID();
  const post = body => dispatch(store, { method: "POST", body });
  const slot = await post({ action: "claim", key, agent: randomUUID() });
  const report = {
    method: slot.method, release: slot.release, source_id: slot.source_id,
    first_g_obs_time: 1234, input_sha256: "f".repeat(64),
    result: { early_visits: 30, late_visits: 20, early_cycles: 0, late_cycles: 0,
      verdict: "No convincing signal", period_days: null, epoch_day: null,
      duration_days: null, score: null },
  };
  const receipt = await post({ action: "submit", key, report });
  assert.deepEqual(receipt.report, report);
  assert.deepEqual(await dispatch(store, { method: "GET", query: { receipt: slot.id } }), receipt);
  assert.equal((await store.read()).version, 2);
});

test("reject non-project URLs and malformed credentials before making requests", t => {
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected request"));
  for (const url of ["https://supabase.co", "http://project.supabase.co", origin + ":8080",
    origin + "/other", origin + "?query", origin + "#fragment", origin + ".invalid",
    origin + "@elsewhere.invalid", "https://user@fake.supabase.co", "https://a.b.supabase.co"]) {
    assert.throws(() => supabaseStore(url, secret), /configuration/);
  }
  for (const config of [null, {}, { ...secret, token: "short" },
    { ...secret, publishableKey: "sb_secret_invalid" }]) {
    assert.throws(() => supabaseStore(origin, config), /configuration/);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("HTTP errors, refused redirects, and transport failures never reveal credential text", async t => {
  const store = supabaseStore(origin, secret);
  const fetch = t.mock.method(globalThis, "fetch");
  for (const error of [401, 409, 500, 307, "offline"]) {
    fetch.mock.mockImplementation(() => {
      if (error === "offline") throw new Error(secret.token);
      return new Response(secret.token, { status: error });
    });
    await assert.rejects(store.replace(0, []), err => {
      assert.equal(err.message, "Mission storage unavailable");
      assert.equal(err.cause, undefined);
      return true;
    });
  }
});

test("invalid responses cannot be mistaken for an empty queue or a lost compare-and-swap", async t => {
  const store = supabaseStore(origin, secret);
  const fetch = t.mock.method(globalThis, "fetch");
  for (const invalid of [null, {}, { version: "0", rows: [] }, { version: 0, rows: [null] }]) {
    fetch.mock.mockImplementation(() => Response.json(invalid));
    await assert.rejects(store.read(), /Invalid mission snapshot/);
    await assert.rejects(store.replace(0, []), /Invalid mission update response/);
  }
  await assert.rejects(store.replace(-1, []), /Invalid mission update/);
});
