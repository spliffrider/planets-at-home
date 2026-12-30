// Server only. The publishable key selects the project. The separate random
// token grants access only to the guarded mission functions.
export function productionStore(){
  return supabaseStore(process.env.MISSION_SUPABASE_URL, {
    publishableKey:process.env.MISSION_SUPABASE_PUBLISHABLE_KEY,
    token:process.env.MISSION_DB_TOKEN
  });
}

export function supabaseStore(url, secret) {
  const { publishableKey, token } = secret ?? {};
  if (typeof url !== "string" ||
      !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.supabase\.co\/?$/.test(url) ||
      typeof publishableKey !== "string" || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey) ||
      typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) {
    throw new Error("Invalid mission storage configuration");
  }
  const root = new URL(url).origin + "/rest/v1/rpc/";
  const versionOK = v => Number.isSafeInteger(v) && v >= 0;
  const rowsOK = rows => Array.isArray(rows) &&
    rows.every(row => row && typeof row === "object" && !Array.isArray(row));

  async function rpc(name, payload) {
    try {
      const response = await fetch(root + name, {
        method: "POST",
        headers: {
          apikey: publishableKey,
          "x-planets-token": token,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok || response.redirected) throw new Error();
      return await response.json();
    } catch {
      // Do not surface response bodies, request details, or transport errors.
      throw new Error("Mission storage unavailable");
    }
  }

  return {
    readSurvey: opts => rpc("pah_survey_read_v2", {opts}),
    writeSurvey: payload => rpc("pah_survey_write_v2", {payload}),
    readResearch: ids => rpc("pah_research_read_v1", {ids}),
    writeResearch: payload => rpc("pah_research_write_v1", {payload}),
    writePeerResearch: payload => rpc("pah_peer_research_v1", {payload}),
    writePeer: payload => rpc("pah_peer_v1", {payload}),
    readPeer: opts => rpc("pah_peer_read_v1", {opts}),
    ingest: (op,nonce,items=null) => rpc("pah_survey_import_v2", {op,nonce,items}),
    async read() {
      const data = await rpc("pah_mission_read_v1", {});
      if (!versionOK(data?.version) || !rowsOK(data.rows)) {
        throw new Error("Invalid mission snapshot");
      }
      return { version: data.version, rows: data.rows };
    },
    async replace(version, rows) {
      if (!versionOK(version) || !rowsOK(rows)) throw new Error("Invalid mission update");
      const result = await rpc("pah_mission_replace_v1", { expected_version: version, items: rows });
      if (typeof result !== "boolean") throw new Error("Invalid mission update response");
      return result;
    },
  };
}
