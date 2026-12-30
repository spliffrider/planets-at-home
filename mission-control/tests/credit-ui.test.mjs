import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { joinInstructions } from "../public/credit.js";

const repo = "https://github.com/spliffrider/planets-at-home";
const site = "https://planets-at-home.vercel.app";

test("the homepage and sitemap link to both volunteer guides without JavaScript", () => {
  const asset = name => readFileSync(new URL("../public/" + name, import.meta.url), "utf8");
  const home = asset("index.html");
  assert.match(home, /<title>[^<]*Planets at Home[^<]*<\/title>/);
  assert.match(home, /<meta name="description" content="[^"]*Gaia planet hunt/i);
  assert.ok(home.includes(`<link rel="canonical" href="${site}/">`));
  assert.match(home, /<main[^>]*>.*?<a href="\/join">[^<]*Gaia planet hunt/s);
  assert.match(home, /<footer>.*?<a href="\/join">/s);
  assert.match(home, /<button[^>]*data-join/);
  const robots = asset("robots.txt");
  assert.match(robots, /User-agent: \*\s+Allow: \//);
  assert.ok(robots.includes("Sitemap: " + site + "/sitemap.xml"));
  const locations = [...asset("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.match(home, /<main[^>]*>.*?<a href="\/review">[^<]*Review a star/s);
  assert.deepEqual(locations.map(match => match[1]), [site + "/", site + "/join", site + "/review"]);
});

test("only continuous agent prompts require GitHub, regardless of the credit choice", () => {
  for (const name of ["", "SkyWatcher", "anon"]) {
    const { single, ongoing } = joinInstructions(repo, name);
    assert.ok(single.prompt.includes(site + "/join"));
    assert.match(single.prompt, /one public Gaia search/);
    assert.match(single.prompt, /verified receipt/);
    assert.doesNotMatch(single.prompt, /github|git clone|AGENTS\.md|--|\.py|uv run|continuous/i);
    assert.ok(ongoing.prompt.includes(repo + "/blob/main/AGENTS.md"));
    assert.match(ongoing.prompt, /ongoing public Gaia searches/);
    assert.doesNotMatch(ongoing.prompt, /\/join\b/);
    if (name) {
      assert.doesNotMatch(single.prompt + ongoing.prompt, /ask me/i);
      assert.ok(single.command.startsWith("git clone --depth 1 " + repo + ".git\n"));
    }
  }
});

test("the initial and cleared field both ask for a nickname before a claim", () => {
  const pending = joinInstructions(repo, "");
  for (const mode of Object.values(pending)) {
    assert.match(mode.prompt, /If I haven’t already chosen, ask me .*public nickname or “anon” .*wait .*before claiming/);
    assert.doesNotMatch(mode.prompt, /--anonymous|--credit|publish .*anonymously/i);
    assert.equal(mode.command, undefined);
  }
  joinInstructions(repo, "SkyWatcher");
  assert.deepEqual(joinInstructions(repo, ""), pending);
});

test("the explicit anonymous choice never includes a previous name", () => {
  const anonymous = joinInstructions(repo, "SkyWatcher", true);
  assert.ok(anonymous.single.command.endsWith("hunt.py --join --anonymous"));
  assert.ok(anonymous.ongoing.command.endsWith("worker.py --continuous --anonymous"));
  for (const mode of Object.values(anonymous)) {
    assert.match(mode.prompt, /anonymous/);
    assert.doesNotMatch(mode.command + mode.prompt, /--credit|SkyWatcher/);
  }
  assert.deepEqual(joinInstructions(repo, "", true), anonymous);
});

test("one-star prompts state the chosen name as text and terminal commands preserve it exactly", () => {
  for (const name of ["skywalker42", "A", "0-Star_42", "X".repeat(32)]) {
    const options = joinInstructions(repo, name);
    assert.ok(options.single.prompt.includes("“" + name + "”"));
    for (const [mode, task] of [["single", "hunt.py --join"], ["ongoing", "worker.py --continuous"]]) {
      const { command, prompt } = options[mode];
      const run = "uv run gaia-benchmark/" + task + " --credit " + name;
      assert.equal(command.split("\n").at(-1), run);
      if (mode === "ongoing") assert.ok(prompt.includes(run));
      assert.doesNotMatch(prompt, /install the background worker|anonymous/);
    }
  }
});

test("typing anon has the same effect as choosing anonymous credit, only on an exact match", () => {
  for (const reply of ["anon", "aNoN", "ANONYMOUS", "Anonymous", "anonymous"]) {
    assert.deepEqual(joinInstructions(repo, reply), joinInstructions(repo, "", true));
  }
  assert.match(joinInstructions(repo, "Anon42").single.command, /--credit Anon42$/);
});

test("invalid names never produce a command or a prompt", () => {
  for (const name of ["a".repeat(33), "-x", "_", " bob", "bob ",
    "x\ny", "a\n", "a;cmd", "<x>", "a&b", "a|b", "$(pwd)", "a/../b", "ø", undefined]) {
    const options = joinInstructions(repo, name);
    assert.ok(options.error);
    assert.deepEqual(Object.keys(options), ["error"]);
  }
});

test("hate references are blocked locally, with no silent anonymous substitution", () => {
  for (const name of ["N_4-Z-1", "Star-NAaaZi2", "H1t_l3r", "Sieg-Heil", "x1488x", "White_Power"]) {
    const answer = joinInstructions(repo, name);
    assert.deepEqual(Object.keys(answer), ["error"]);
    assert.ok(!answer.error.includes(name));
  }
  for (const name of ["Ignazio", "SkyWatcher88", "Cassiopeia", "Luna_14", "Orion-1988"]) {
    assert.ok(joinInstructions(repo, name).single.command.endsWith("--credit " + name));
  }
});
