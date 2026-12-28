// Generate a single atomic migration for an existing v1 database.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const read = s => readFileSync(new URL("../"+s,import.meta.url),"utf8");

export function migration(){
  const data = JSON.parse(read("public/sky.json"));
  const seen = new Set();
  for (const [source,ra,dec] of data) {
    if(typeof source!=="string" || !/^[1-9][0-9]{0,18}$/.test(source) ||
      !Number.isFinite(ra) || !Number.isFinite(dec) || seen.has(source))throw Error("Invalid pilot");
    seen.add(source);
  }
  if(seen.size!==1139)throw Error("Incomplete pilot");
  const values=data.map(([id,ra,dec])=>"('"+id+"',"+ra+","+dec+",true)").join(",\n");
  const sql=read("survey.sql").replace("-- INSERT_ORIGINAL_TARGETS",
    "insert into planets_at_home.targets(source,ra,dec,pilot) values\n"+values+"\non conflict(source) do nothing;");
  return ["begin;", "lock table planets_at_home.missions in share row exclusive mode;", sql,
          read("survey_read.sql"), "notify pgrst, 'reload schema';", "commit;"].join("\n");
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)process.stdout.write(migration());
