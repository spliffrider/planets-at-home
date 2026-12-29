import rules from "./name-policy.json" with { type: "json" };

// Only compare normalized copies. A valid byline keeps its exact spelling.
const fold = s => s.replace(/[0-9]/g, c => rules.leet[c] ?? c);
const collapse = s => s.replace(/(.)\1+/g, "$1");
const trimDigits = s => s.replace(/^\d+|\d+$/g, "");

export const isAnonymousReply = name => typeof name === "string" && /^(anon|anonymous)$/i.test(name);

export function creditError(name) {
  if (typeof name !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(name)) {
    return "Use 1–32 letters (A–Z), digits, underscores or hyphens. Start with a letter or digit.";
  }
  if (isAnonymousReply(name)) return "Select “Contribute anonymously” or choose another nickname.";
  const parts = name.toLowerCase().split(/[_-]+/);
  const compact = parts.join("");
  const folded = fold(compact);
  const variants = [compact, folded, collapse(folded)];
  // Match short terms as words to avoid blocking names such as Ignazio.
  const blocked = rules.substrings.some(term => variants.some(s => s.includes(term))) ||
    [...parts, compact].some(part => {
      const word = trimDigits(fold(part));
      return [trimDigits(part), word, collapse(word)].some(s => rules.words.includes(s));
    });
  return blocked ? "That public name is unavailable. Choose another or contribute anonymously." : "";
}
