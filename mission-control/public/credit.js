import { creditError } from "./name-policy.js";

// Build copyable text locally. Never truncate a name or silently drop a bad one.
export function joinInstructions(repo, name) {
  const error = name === "" ? "" : creditError(name);
  if (error) return { error };
  const flag = name ? " --credit " + name : "";
  const start = "git clone --depth 1 " + repo + ".git\ncd planets-at-home\nuv run gaia-benchmark/";
  const ask = "Help Sensi find planets on PlanetsAtHome. Follow " + repo + "/blob/main/AGENTS.md and ";
  const once = "hunt.py --join" + flag;
  const worker = "worker.py --continuous" + flag;
  return {
    single: {
      prompt: ask + "join one Gaia search. " + (name
        ? "Use `uv run gaia-benchmark/" + once + "` to publish the result with my chosen name. Verify the credit and show me the receipt."
        : "You may send the anonymous result to Mission Control. Show me the receipt."),
      command: start + once,
    },
    ongoing: {
      prompt: ask + "keep checking Gaia stars one at a time. " + (name
        ? "Use the terminal worker on any platform. Publish each result with my chosen name using `uv run gaia-benchmark/" + worker + "`. Verify the credit."
        : "Publish each result anonymously to Mission Control. On a Mac, install the background worker. Elsewhere, use the terminal worker.") +
        " Show me the first verified receipt and how to stop.",
      command: start + worker,
    },
  };
}
