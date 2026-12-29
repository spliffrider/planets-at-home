import assert from "node:assert/strict";
import test from "node:test";
import { joinInstructions } from "../public/credit.js";

const repo = "https://github.com/spliffrider/planets-at-home";

test("the initial and cleared field both ask for a nickname before a claim", () => {
  const pending = joinInstructions(repo, "");
  for (const mode of Object.values(pending)) {
    assert.match(mode.prompt, /Ask me .*public nickname or “anon” before claiming/);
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

test("each named prompt copies the exact terminal command for that mode", () => {
  for (const name of ["skywalker42", "A", "0-Star_42", "X".repeat(32)]) {
    const options = joinInstructions(repo, name);
    for (const [mode, task] of [["single", "hunt.py --join"], ["ongoing", "worker.py --continuous"]]) {
      const { command, prompt } = options[mode];
      const run = "uv run gaia-benchmark/" + task + " --credit " + name;
      assert.equal(command.split("\n").at(-1), run);
      assert.ok(prompt.includes(run));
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
