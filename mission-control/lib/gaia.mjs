// ESA Gaia DR4 source IDs encode the nested level-12 cell above bit 35.
// Removing another 2*(12-4) bits groups them into 3,072 level-4 cells.
// https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_main_source_catalogue/ssec_dm_gaia_source.html
import { setTimeout as sleep } from "node:timers/promises";

const TAP = "https://gea.esac.esa.int/tap-server/tap/async";
const JOB = /^[a-zA-Z0-9_-]{1,100}$/;
const CELL_WIDTH = 1n << 51n;
const ID = /^[1-9][0-9]{0,18}$/;
const DECIMAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const MAX_BYTES = 64 * 1024;

function check(ok) {
  if (!ok) throw new Error("Invalid Gaia TAP page");
}

async function csv(response) {
  // TOP stays below MAXREC. Reject TAP error documents, partial transfers
  // and explicit overflow indicators instead of treating them as empty cells.
  const length = response.headers.get("content-length");
  if (response.status !== 200 || response.redirected || !response.body ||
      !/^text\/csv(?:;|$)/i.test(response.headers.get("content-type") ?? "") ||
      response.headers.has("content-range") ||
      /overflow|error/i.test(response.headers.get("query-status") ?? "") ||
      (length !== null && !(/^[0-9]+$/.test(length) && Number(length) <= MAX_BYTES))) {
    await response.body?.cancel();
    throw new Error("Gaia TAP response unavailable or incomplete");
  }
  const bytes = new Uint8Array(MAX_BYTES);
  let size = 0;
  for await (const chunk of response.body) {
    check(size + chunk.length <= MAX_BYTES);
    bytes.set(chunk, size);
    size += chunk.length;
  }
  if (length !== null && !response.headers.has("content-encoding")) check(size === Number(length));
  const result = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, size));
  check(result.endsWith("\n"));
  const lines = result.split(/\r?\n/);
  lines.pop(); // final newline
  check(fields(lines.shift()).join(",") === "source_id,ra,dec");
  return lines;
}

// Only the three fixed column names and numeric fields are legal here.
// Optional CSV quotes must surround a whole field. No embedded commas.
function fields(line) {
  const values = line.split(",");
  check(values.length === 3);
  return values.map(value => value.replace(/^"([^"]*)"$/, "$1"));
}

// Respect explicit service delays in either HTTP form. An access refusal
// stops the schedule until an operator has reviewed it.
function servicePause(response, job) {
  if ([401, 403].includes(response.status)) return { blocked: true };
  const retry = response.headers.get("retry-after");
  if (response.status !== 429 && response.status < 500 && !retry) return null;
  const seconds = /^\d+$/.test(retry) ? Number(retry) :
    Math.ceil((Date.parse(retry) - Date.now()) / 1000);
  if (seconds > 315360000) return { blocked: true };
  const delay = Math.max(3600, seconds || 0);
  return job ? { job, delay } : { delay };
}

// Submit once. Check the phase only once per scheduler tick. Retain the
// opaque job ID between ticks, never a remote URL or an ESA login.
async function archiveJob(params, job, signal, pause) {
  const options = { cache: "no-store", redirect: "error", signal,
    credentials: "omit", headers: { "User-Agent": "PlanetsAtHome/1.0 (+https://planets-at-home.vercel.app)" } };
  if (job === undefined) {
    params.set("PHASE", "RUN");
    const start = await fetch(TAP, {
      ...options, method: "POST", body: params, redirect: "manual",
    });
    const location = start.headers.get("location") ?? "";
    await start.body?.cancel();
    if (start.status !== 303) {
      const hold = servicePause(start);
      if (hold) return hold;
      throw new Error("Gaia TAP job unavailable");
    }
    check(location.startsWith(TAP + "/"));
    job = location.slice(TAP.length + 1);
    check(JOB.test(job));
    const hold = servicePause(start, job);
    if (hold) return hold;
    await pause(12000, undefined, { signal });
  }
  check(typeof job === "string" && JOB.test(job));
  const path = TAP + "/" + job;
  const phase = await fetch(path + "/phase", options);
  const hold = servicePause(phase, job);
  if (hold) {
    await phase.body?.cancel();
    return hold;
  }
  check(phase.status === 200 && !phase.redirected);
  const state = (await phase.text()).trim();
  if (["PENDING", "QUEUED", "EXECUTING"].includes(state)) return { job };
  check(state === "COMPLETED");
  const response = await fetch(path + "/results/result", {
    ...options, headers: { ...options.headers, Accept: "text/csv", "Accept-Encoding": "identity" },
  });
  const wait = servicePause(response, job);
  if (wait) {
    await response.body?.cancel();
    return wait;
  }
  return { lines: await csv(response) };
}

export async function fetchPage({ cell, after = null, limit = 8, signal, job }, pause = sleep) {
  if (!Number.isInteger(cell) || cell < 0 || cell >= 3072 ||
      !Number.isInteger(limit) || limit < 1 || limit > 256) {
    throw new RangeError("Invalid Gaia cell or page size");
  }
  const low = BigInt(cell) * CELL_WIDTH;
  const high = low + CELL_WIDTH;
  if (after !== null && (typeof after !== "string" || !ID.test(after) ||
      BigInt(after) < low || BigInt(after) >= high)) {
    throw new RangeError("Invalid Gaia cursor");
  }
  const query = [
    "SELECT TOP " + limit + " source_id,ra,dec FROM gaiadr4.gaia_source",
    "WHERE source_id " + (after === null ? ">= " + low : "> " + after),
    "AND source_id < " + high,
    "AND phot_g_mean_mag BETWEEN 10 AND 15 AND phot_g_n_obs >= 600",
    "AND phot_variable_best_class IS NULL ORDER BY source_id",
  ].join(" ");
  const params = new URLSearchParams({
    REQUEST: "doQuery", LANG: "ADQL", FORMAT: "csv", MAXREC: String(limit + 1), QUERY: query,
  });
  const timeout = AbortSignal.timeout(45_000);
  const deadline = signal ? AbortSignal.any([signal, timeout]) : timeout;
  deadline.throwIfAborted();
  const page = await archiveJob(params, job, deadline, pause);
  if (!page.lines) return page;
  const { lines } = page;
  deadline.throwIfAborted();
  check(lines.length <= limit);
  let previous = after === null ? low - 1n : BigInt(after);
  const targets = lines.map(line => {
    const [source, longitude, latitude] = fields(line);
    check(ID.test(source) && DECIMAL.test(longitude) && DECIMAL.test(latitude));
    const id = BigInt(source), ra = Number(longitude), dec = Number(latitude);
    check(id > previous && id < high && ra >= 0 && ra < 360 && dec >= -90 && dec <= 90);
    previous = id;
    return { source, ra, dec };
  });
  // Even a short nonempty page gets a follow-up query at its last exact ID.
  return { targets, exhausted: targets.length === 0 };
}
