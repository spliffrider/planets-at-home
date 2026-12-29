import { creditError } from "./name-policy.js";

// Build copyable text locally. Never truncate a name or silently drop a bad one.
export function joinInstructions(repo, name, anonymous = false) {
  const pending = !anonymous && name === "";
  if (!anonymous && !pending) {
    const error = creditError(name);
    if (error) return { error };
  }
  const start = "git clone --depth 1 " + repo + ".git\ncd planets-at-home\n";
  function instructions(continuous) {
    const intro = "Help Planets@Home. Follow " + repo + "/blob/main/AGENTS.md and " +
      (continuous ? "keep searching Gaia stars one at a time in the terminal. " : "search one Gaia star. ");
    const receipt = continuous ? " Show me the first verified receipt and how to stop." : " Show me the verified receipt.";
    if (pending) {
      return { prompt: intro + "Ask me what public nickname to use before claiming a star. Wait for my choice, then publish with the credit I chose." + receipt };
    }
    const run = "uv run gaia-benchmark/" + (continuous ? "worker.py --continuous" : "hunt.py --join") +
      (anonymous ? " --anonymous" : " --credit " + name);
    const credit = anonymous ? "anonymously" : "under my chosen nickname";
    return {
      prompt: intro + "Use `" + run + "` to publish " + (continuous ? "each result " : "the result ") +
        credit + ". Verify the credit." + receipt,
      command: start + run,
    };
  }
  return { single: instructions(false), ongoing: instructions(true) };
}
