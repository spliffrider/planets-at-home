// Fresh checkout only: node scripts/demo-survey.mjs --generate-demo
// These fictional light curves exercise the queue. They do not model Gaia's observing schedule.
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function demoSurvey() {
  let state = 20261212;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };

  // Three quiet sources, two recurring dips and one isolated outlier.
  const targets = [0, 0, 0, 3.74, 5.57, 0].map((period, index) => {
    const source = String(index + 1).padStart(6, "0");
    const rows = [];
    let day = 0;
    for (let visit = 1; visit <= 108; visit++) {
      day += 8 + random() * 10;
      let dip = index === 5 && visit === 40 ? 0.06 : 0;
      if (period) {
        // Sample several events in each of the early and held-out windows.
        const center = (Math.round(day / period - 0.35) + 0.35) * period;
        if (visit % 10 === 0) day = center + (random() - 0.5) * period * 0.01;
        if (Math.abs(day - center) < period * 0.015) dip = index === 3 ? 0.018 : 0.12;
      }
      const error = 0.8 + random() * 0.6;
      const mag = 11 + 0.6 * index + dip + (random() - 0.5) * 0.003 * error;
      rows.push([Number(day.toFixed(7)), Number(mag.toFixed(6)), Number(error.toFixed(3))]);
    }
    return { id: `dr4-${source}-v1`, source, epoch: 1700 + index, rows };
  });
  const archiveSha256 = createHash("sha256").update(JSON.stringify(targets.map(t => t.rows))).digest("hex");
  return {
    synthetic: true,
    batches: [{
      query: "Synthetic demo with six fictional sources. No Gaia archive observations were used.",
      archiveSha256,
      requested: targets.map(t => t.source),
    }],
    targets: targets.map(t => ({ ...t, batch: archiveSha256 })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3 || process.argv[2] !== "--generate-demo") {
    throw new Error("Usage on a fresh checkout: node scripts/demo-survey.mjs --generate-demo");
  }
  const data = new URL("../data/", import.meta.url);
  const survey = new URL("survey.json", data);
  const pilot = new URL("blind-pilot.json", data);
  // Check both paths before writing either one. Exclusive creation also guards against races.
  for (const file of [survey, pilot]) {
    if (lstatSync(file, { throwIfNoEntry: false })) throw new Error(`Refusing to overwrite ${file.pathname}`);
  }
  mkdirSync(data, { recursive: true });
  writeFileSync(survey, JSON.stringify(demoSurvey()) + "\n", { flag: "wx" });
  writeFileSync(pilot, JSON.stringify({ manifestSha256: "", scoreSha256: "", entries: [] }) + "\n", { flag: "wx" });
  console.log("Created six synthetic demo sources with no previous reviews.");
}
