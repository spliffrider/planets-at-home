// Development only. Run the same transitions as production against a separate
// embedded database, mirroring only local parents that have TESS reports.
import {PGlite} from "@electric-sql/pglite";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";

export async function localPeers(store,records,path=".dev-state/peer-postgres"){
  const db=new PGlite(path);
  const digest=s=>createHash("sha256").update(s).digest("hex");
  const roles=await db.query("select rolname from pg_roles");
  for(const name of ["anon","authenticated","service_role"]){
    if(!roles.rows.some(r=>r.rolname===name))await db.exec("create role "+name);
  }
  for(const name of ["supabase","research","peer"])
    await db.exec(readFileSync(new URL("../"+name+".sql",import.meta.url),"utf8"));
  const token=(await db.query("select planets_at_home.issue_token() as token")).rows[0].token;
  await db.query("select set_config('request.headers',$1,false)",[JSON.stringify({"x-planets-token":token})]);
  const copied=new Set();
  async function rpc(fn,input){
    const parents=(await store.read()).rows;
    const added=[];
    return db.transaction(async tx=>{
      for(const row of records.values()){
        if(copied.has(row.id))continue;
        const parent=parents.find(r=>r.id===row.report.receipt && r.submitted);
        if(!parent)continue;
        await tx.query("insert into planets_at_home.missions "+
          "(id,signature,client,source,purpose,started,expires,submitted,report) values "+
          "($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict(id) do nothing",
          [parent.id,digest(parent.id),parent.client||digest("fixture:"+parent.id),parent.source,
           parent.purpose,parent.started,parent.expires,parent.submitted,JSON.stringify(parent.report)]);
        await tx.query("insert into planets_at_home.research (id,report,submitted) values ($1,$2,$3) on conflict do nothing",
          [row.id,JSON.stringify(row.report),row.submitted]);
        if(row.client)await tx.query("insert into planets_at_home.research_clients values($1,$2) on conflict do nothing",
          [row.id,row.client]);
        added.push(row.id);
      }
      const result=await tx.query("select public."+fn+"($1::jsonb) as reply",[JSON.stringify(input)]);
      return result.rows[0].reply;
    }).then(reply=>{
      for(const key of added)copied.add(key);
      return reply;
    });
  }
  return {readPeer:opts=>rpc("pah_peer_read_v1",opts),writePeer:payload=>rpc("pah_peer_v1",payload),close:()=>db.close()};
}
