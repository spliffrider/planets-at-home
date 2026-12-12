import catalog from "@/data/survey.json";
import { median } from "./gaia";
import { verifyPeriod } from "./verify";

export interface Target {
  id:string;
  source:string;
  batch:string;
  rows:number[][];
}
export const targets:Target[] = catalog.targets;
export const demo = "synthetic" in catalog && catalog.synthetic === true;
export type Finding = {
  dataset: string;
  outcome: "candidate" | "no_candidate" | "insufficient_data";
  period: number | null;
  evidence: string;
};

export function series(target: Target) {
  return target.rows.map(([day, mag, error]) => ({day, mag, error}));
}

export function training(target: Target) {
  const rows = series(target);
  const span = rows[rows.length-1].day;
  return rows.filter(r => r.day <= span*2/3);
}

export function packet(target: Target) {
  return ["elapsed_day,G_mag,sigma_mmag", ...training(target).map(r =>
    [r.day.toFixed(7),r.mag.toFixed(6),r.error.toFixed(3)].join(",")), ""].join("\n");
}

export async function digest(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
}

export function assess(target: Target, finding: Finding) {
  const early = training(target);
  const baseline = median(early.map(r => r.mag));
  const noise = 1.4826 * median(early.map(r => Math.abs(r.mag - baseline)));
  const deep = early.filter(r => r.mag-baseline > 6*Math.max(noise, r.error/1000));
  const episodes = deep.filter((r,i) => !i || r.day-deep[i-1].day > .25).length;
  const later=series(target).slice(early.length);
  const laterDeep=later.filter(r => r.mag-baseline > 6*Math.max(noise,r.error/1000));
  const laterEpisodes=laterDeep.filter((r,i)=>!i || r.day-laterDeep[i-1].day > .25).length;
  const counts = {early:early.length, later:later.length, deep:deep.length, episodes, laterDeep:laterDeep.length, laterEpisodes};
  // A poor proposed period can fail even when the star merits another look.
  const unexplained = episodes >= 4 || laterEpisodes >= 2;
  if (finding.period !== null) {
    const rows = series(target);
    const check = verifyPeriod(rows, rows[rows.length-1].day, finding.period);
    return {...counts, status:check.status, reason:check.reason, hits:check.hits,
      falseAlarms:check.falseAlarms, misses:check.misses, followup:unexplained || check.status !== "Rejected"};
  }
  const followup = unexplained || finding.outcome === "insufficient_data";
  return {...counts, status:followup ? "Needs another review" : "Screened",
    reason: finding.outcome === "insufficient_data" ? "The volunteer could not assess a repeat with these visits."
      : "The volunteer reported no convincing repeat in the early visits. A planet could still be present.",
    hits:null, falseAlarms:null, misses:null, followup};
}
