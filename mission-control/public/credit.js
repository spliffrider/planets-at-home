import { creditError, isAnonymousReply } from "./name-policy.js";

// Build copyable text locally. Never truncate a name or silently drop a bad one.
export function joinInstructions(repo, name, anonymous = false) {
  anonymous ||= isAnonymousReply(name);
  const pending = !anonymous && name === "";
  if (!anonymous && !pending) {
    const error = creditError(name);
    if (error) return { error };
  }
  const start = "git clone --depth 1 " + repo + ".git\ncd planets-at-home\n";
  function instructions(continuous) {
    const intro = "Contribute to Planets@Home. Follow " + repo + "/blob/main/AGENTS.md for " +
      (continuous ? "ongoing public Gaia searches in the terminal. " : "one public Gaia search. ");
    const receipt = continuous ? " Show me the first verified receipt and how to stop." : " Show me the verified receipt.";
    if (pending) {
      return { prompt: intro + "Ask me for a public nickname or “anon” before claiming a star if I haven’t already chosen." + receipt };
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
