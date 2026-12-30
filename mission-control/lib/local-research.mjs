// The preview uses its own ledger. Production commits in research.sql.
export function localResearchStore(missions,rows,persist,clock=Date.now){
  return {
    async readResearch(ids){return {rows:ids.filter(id=>rows.has(id)).map(id=>rows.get(id))};},
    writePeerResearch(input){return this.writeResearch(input)},
    async writeResearch({id,report,client}){
      const parent=(await missions.read()).rows.find(r=>r.id===report.receipt && r.submitted);
      if(!parent)return {error:404};
      if(parent.source!==report.source_id)return {error:409};
      if(rows.has(id))return rows.get(id);
      const now=clock();
      const recent=[...rows.values()].filter(r=>Date.parse(r.submitted)>now-300000);
      if(recent.length>=30 || recent.filter(r=>r.report.receipt===parent.id).length>=5)return {error:429};
      const next={id,report:structuredClone(report),submitted:new Date(now).toISOString(),...(client?{client}:{})};
      persist([...rows.values(),next]);
      rows.set(id,next);
      return next;
    }
  };
}
