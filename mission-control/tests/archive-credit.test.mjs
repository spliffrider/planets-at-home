import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {randomUUID} from "node:crypto";
import {publicLeaderboard} from "../lib/queue.mjs";
import {project,prior,findCandidates,liveSignals} from "../public/candidates.js";

const archive=path=>readFileSync(new URL("../../research/archive/"+path,import.meta.url),"utf8");
const asOf="2026-12-29T01:00:00.000Z";
const row=(credit,reports)=>({credit,reports,stars:reports,visits:80*reports,followups:0,
  latest:randomUUID(),lastSubmitted:asOf});

test("the archive is credited once without inflating survey totals, visits or rank",()=>{
  const owner=row("sensiburner",2);
  const other=row("Sensi",4);
  const data=publicLeaderboard({asOf,returned:10,contributors:[
    owner,{...other,archive:{reports:99}},row("Sensiburner",1)]});
  const notes=archive("provenance.csv").split(/\r?\n/).map(line=>line.split(",")[0])
    .filter(path=>/^runs\/.*\.md$/.test(path));
  assert.equal(new Set(notes).size,249);
  assert.equal(new Set(notes.map(path=>path.split("/")[1])).size,235);
  assert.equal(data.named,7);
  assert.equal(data.returned,10);
  assert.deepEqual(data.contributors[0],{...other,rank:1});
  assert.deepEqual(data.contributors[1],{...owner,rank:2,archive:{
    release:"v0.1.0",reports:notes.length,projectLeads:project.length,earlierListings:prior.length}});
  assert.ok(!data.contributors[2].archive);
});

test("both archive lists are searchable by the public byline and retain original listings",()=>{
  assert.equal(findCandidates(project,"sensiburner").length,7);
  assert.equal(findCandidates(prior,"sensiburner").length,3);
  assert.equal(findCandidates(project,"Sensi").length,7);
  assert.deepEqual(prior.map(c=>c.listedBy),["Gaia","Eumemic","Roth et al."]);
  const [signal]=liveSignals([{source_id:project[0].source,state:"submitted",purpose:"first",
    report:{credit:"Sensi",result:{verdict:"Repeat for review",period_days:2,late_cycles:3}}}]);
  assert.equal(signal.finder,"Sensi");
  assert.deepEqual(findCandidates([signal],"sensiburner"),[]);
});
