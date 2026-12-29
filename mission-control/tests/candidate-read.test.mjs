import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { localDispatch } from "../lib/local-views.mjs";
import { readOptions, survey } from "../lib/queue.mjs";

const query={candidates:"all"};
const request={method:"GET",query};
const now=Date.UTC(2026,11,28), asOf=new Date(now).toISOString();
const flag="Repeat for review";
const read=data=>survey({async readSurvey(opts){
  assert.deepEqual(opts,query);
  return data;
}},request);

test("the candidates view is an exact read option in both stores",async()=>{
  assert.deepEqual(readOptions(query),query);
  for(const bad of [{candidates:""},{candidates:"first"},{candidates:["all"]},
    {...query,leaderboard:"all"},{...query,receipt:randomUUID()},{...query,log:"flag"},
    {...query,export:"json"},{...query,after:""},{...query,offset:"0"}]){
    assert.throws(()=>readOptions(bad),e=>e.status===400);
    await assert.rejects(localDispatch({},{method:"GET",query:bad}),e=>e.status===400);
  }
  assert.deepEqual(await read({asOf,reports:[]}),{asOf,reports:[]});
  await assert.rejects(read({asOf,events:[]}),e=>e.status===503);
});

test("a first-pass repeat keeps every submitted check and only its original finder",async()=>{
  function slot(source,purpose,verdict,credit){
    return {source,purpose,id:randomUUID(),client:"private",signature:"private",started:1,
      expires:now+1,submitted:2,report:{source_id:source,...(credit?{credit}:{}),result:{verdict}}};
  }
  const a="1317934702171679616", b="1317934702171679617";
  const rows=[
    slot(b,"followup","Insufficient coverage","Later"),
    slot(a,"followup","No reliable repeat","Checker"),
    slot(b,"first",flag),
    slot(a,"first",flag,"Finder"),
    {...slot("3","first",flag,"Pending"),submitted:null,report:null},
    slot("4","first","No convincing signal","Other"),
    slot("4","followup",flag,"Other"),
    slot("5","first",flag,"N_4-Z-1"),
    {...slot("5","followup",flag,"Pending"),submitted:null,report:null},
    ...Array.from({length:501},(_,i)=>slot(String(100+i),"first","No convincing signal"))
  ];
  const store={async read(){return {rows,version:0}}};
  const data=await localDispatch(store,request,()=>now);
  assert.deepEqual(data.reports.map(r=>[r.source_id,r.purpose,r.report.credit]),[
    [a,"first","Finder"],[a,"followup","Checker"],[b,"first",undefined],
    [b,"followup","Later"],["5","first",undefined]
  ]);
  const exported=await localDispatch(store,{method:"GET",query:{export:"json"}},()=>now);
  assert.deepEqual(data,{asOf,reports:[3,1,2,0,7].map(i=>exported.reports.find(r=>r.id===rows[i].id))});
  assert.doesNotMatch(JSON.stringify(data),/private|N_4-Z-1|Pending/);
  const legacy=structuredClone(data);
  legacy.reports[4].report.credit="N_4-Z-1";
  assert.deepEqual(await read(legacy),data);
  assert.equal(legacy.reports[4].report.credit,"N_4-Z-1");
});
