import "./sites-env.mjs";
import { spawnSync } from "node:child_process";

// A dedicated config keeps migration paths relative to the project root.
const result = spawnSync(process.execPath, [
  "./node_modules/wrangler/bin/wrangler.js", "d1", "migrations", "apply", "DB",
  "--local", "--config", "wrangler.local.json", "--persist-to", ".wrangler/state",
], {stdio:["ignore","inherit","inherit"]});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
