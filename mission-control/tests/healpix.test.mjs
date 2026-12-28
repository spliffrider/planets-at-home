import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tileAt,point,boundary } from "../public/healpix.js";

test("the complete 3,072-region grid round-trips through sky coordinates",()=>{
  for(let id=0;id<3072;id++){
    for(const [x,y] of [[.5,.5],[.05,.95],[.95,.05],[.02,.02],[.98,.98]]){
      const [ra,dec]=point(id,x,y);
      assert.equal(tileAt(ra,dec),id);
      assert.equal(tileAt(ra-360,dec),id);
    }
    const edge=boundary(id);
    assert.ok(edge.every(([ra,dec])=>Number.isFinite(ra)&&Math.abs(dec)<=90));
    const longitude=edge.map(([ra])=>ra);
    assert.ok(Math.max(...longitude)-Math.min(...longitude)<=90.001);
  }
});

test("original map markers land in their encoded order-4 region",()=>{
  const catalog=JSON.parse(readFileSync(new URL("../public/sky.json",import.meta.url)));
  assert.equal(new Set(catalog.map(([source])=>source)).size,1139);
  for(const [source,ra,dec] of catalog)assert.equal(tileAt(ra,dec),Number(BigInt(source)>>51n));
});
