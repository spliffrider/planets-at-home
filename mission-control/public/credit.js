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
    const intro = "Contribute to Planets@Home. Follow " + (continuous
      ? repo + "/blob/main/AGENTS.md for ongoing public Gaia searches in the terminal. "
      : "https://planets-at-home.vercel.app/join for one public Gaia search. ");
    const receipt = continuous ? " Show me the first verified receipt and how to stop." : " Show me the verified receipt.";
    if (pending) {
      return { prompt: intro + "If I haven’t already chosen, ask me for a public nickname or “anon” and wait for my reply before claiming a star." + receipt };
    }
    const run = "uv run gaia-benchmark/" + (continuous ? "worker.py --continuous" : "hunt.py --join") +
      (anonymous ? " --anonymous" : " --credit " + name);
    const credit = anonymous ? "Publish anonymously." : "Use my chosen public nickname “" + name + "” exactly.";
    return {
      prompt: intro + (continuous ? "Use `" + run + "` to publish each result." : credit) +
        " Verify the credit." + receipt,
      command: start + run,
    };
  }
  return { single: instructions(false), ongoing: instructions(true) };
}
