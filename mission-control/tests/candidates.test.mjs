import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
import {project, prior, liveSignals, findCandidates} from "../public/candidates.js";

test("the archive distinguishes earlier listings and preserves sources and evidence links",()=>{
  assert.deepEqual(project.map(c=>c.rank),[1,2,3,3,5,5,5]);
  assert.deepEqual(project.slice(0,2).map(c=>c.target),["TIC 357497707","TIC 23350311"]);
  assert.equal(prior.length,3);
  assert.ok(prior.every(c=>c.prior && c.listedBy && !c.rank));
  assert.ok(project.every(c=>c.reason && !c.listedBy));
  const all=[...project,...prior];
  assert.equal(new Set(all.map(c=>c.source)).size,all.length);
  const list=readFileSync(new URL("../../research/archive/README.md",import.meta.url),"utf8");
  for(const c of all){
    const line=list.split("\n").find(s=>s.includes(c.source));
    assert.ok(line?.includes(c.target) && line.includes(c.period),c.target);
    assert.ok(c.evidence && c.caveat && c.refs.length);
    for(const ref of c.refs){
      assert.match(ref.path,/^research\/[a-zA-Z0-9._/-]+\.md$/);
      assert.ok(readFileSync(new URL("../../"+ref.path,import.meta.url),"utf8").length);
    }
  }
  assert.equal(findCandidates(all,"tic23350311")[0].rank,2);
  assert.equal(findCandidates(all," Gaia-ASOI-00130 ")[0].listedBy,"Gaia");
  assert.equal(findCandidates(all,"TIC 229377753").length,0);
});

function signal(source,purpose="first",credit,change={}){
  return {id:randomUUID(),purpose,source_id:source,state:"submitted",submitted:"2026-12-29T04:05:06.000Z",
    report:{source_id:source,credit,input_sha256:"b".repeat(64),method:"gaia-g-v1",release:"Gaia DR4",
      result:{verdict:"Repeat for review",period_days:2.5,epoch_day:1,duration_days:.1,
        early_cycles:4,late_cycles:3,early_visits:90,late_visits:65,late_covered_cycles:3,
        early_depth_mmag:13,late_depth_mmag:14,score:3.9,...change}}};
}

test("rank groups keep original credit and show contradicting and inconclusive checks",()=>{
  const a="5400854751187824896",b="5400854751187824897";
  const first=signal(a),other=signal(b,"first","Alpha");
  const check=signal(a,"followup","Vega");
  assert.deepEqual(liveSignals([]),[]);
  assert.deepEqual(liveSignals([check,signal(b,"first","Alpha",{verdict:"No reliable repeat"})]),[]);
  const ranked=liveSignals([check,other,first]);
  assert.equal(ranked.length,2);
  assert.equal(ranked[0].source,a);
  assert.equal(ranked[0].finder,"Anonymous");
  assert.equal(ranked[0].checks[0].report.credit,"Vega");
  assert.equal(ranked[0].status,"Same result");
  assert.equal(ranked[1].status,"Awaiting check");
  assert.equal(findCandidates(ranked,"vega")[0].source,a);
  for(const changes of [{period_days:5},{epoch_day:1.25},{late_cycles:2},{verdict:"No reliable repeat"}]){
    assert.equal(liveSignals([first,signal(a,"followup","Sky",changes)])[0].status,"Different result");
  }
  const inconclusive=signal(a,"followup","Sky",{verdict:"Insufficient coverage"});
  assert.equal(liveSignals([first,inconclusive])[0].status,"Inconclusive check");
  check.report.input_sha256="a".repeat(64);
  assert.notEqual(liveSignals([check,first])[0].status,"Same result");
});

test("more reported hits rank first within a check status, ties share a rank",()=>{
  const rows=liveSignals([signal("30"),signal("31"),signal("20","first","Sun",{late_cycles:4,late_covered_cycles:5})]);
  assert.deepEqual(rows.map(r=>[r.rank,r.source]),[[1,"20"],[2,"30"],[2,"31"]]);
});
