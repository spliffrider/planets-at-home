import test from "node:test";
import assert from "node:assert/strict";
import { standingsPage, linkedNickname } from "../public/leaderboard.js";

const rows=Array.from({length:18},(_,i)=>({credit:"Star"+(i+1),rank:i+1}));

test("the nickname filter keeps global ranks and searches the whole board",()=>{
  assert.deepEqual(standingsPage(rows,"  STAR17 ",0).items,[rows[16]]);
  assert.equal(standingsPage(rows,"missing",4).count,0);
  assert.deepEqual(standingsPage([],"",1),{items:[],count:0,page:0,start:0});
  assert.equal(standingsPage(rows,"",0).items.length,8);
  assert.deepEqual(standingsPage(rows,"",2).items,rows.slice(16));
  assert.equal(standingsPage(rows.slice(0,9),"",2).page,1);
});

test("a shared contributor link selects that exact spelling without merging names",()=>{
  const names=[{credit:"Star",rank:1},{credit:"star",rank:1},...rows];
  assert.equal(linkedNickname("#leaderboard/Star"),"Star");
  assert.equal(linkedNickname("#leaderboard"),"");
  assert.equal(linkedNickname("#leaderboard/<tag>"),"");
  assert.equal(linkedNickname("#leaderboard/N_4-Z-1"),"");
  assert.deepEqual(standingsPage(names,"Star",0,true).items,[names[0]]);
  assert.equal(standingsPage(names,"Star",0).count,20);
});
