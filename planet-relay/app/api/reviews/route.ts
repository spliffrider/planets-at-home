import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { gaiaClaims } from "@/db/schema";
import { json, readClaim } from "@/lib/claim-request";
import { parseClaim, type Receipt } from "@/lib/gaia";
import { verify } from "@/lib/verify";

export const dynamic = "force-dynamic";
function receipt(row: typeof gaiaClaims.$inferSelect): Receipt {
  const claim=parseClaim(row);
  return {...claim, id:row.id, createdAt:row.createdAt, check:verify(claim)};
}

export async function GET(request:Request) {
  const id=new URL(request.url).searchParams.get("id");
  try {
    const db=getDb();
    if (id!==null) {
      if (!/^[a-f0-9]{32}$/.test(id)) return json({error:"Invalid review receipt."},400);
      const row=await db.select().from(gaiaClaims).where(eq(gaiaClaims.id,id)).get();
      return row ? json(receipt(row)) : json({error:"This review receipt could not be found."},404);
    }
    return json({reviews:[]});
  } catch { return json({error:"Review storage is temporarily unavailable. Please try again."},503); }
}
export async function POST(request:Request) {
  let claim;
  try { claim=await readClaim(request); }
  catch(e) { return json({error:e instanceof Error?e.message:"Invalid review."},400); }
  try {
    const db=getDb();
    const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode([claim.dataset,claim.source,claim.period].join("|")));
    const id=Array.from(new Uint8Array(digest).slice(0,16),b=>b.toString(16).padStart(2,"0")).join("");
    const insert=db.insert(gaiaClaims).values({...claim,id,createdAt:Date.now()}).onConflictDoNothing();
    await insert;
    const row=await db.select().from(gaiaClaims).where(eq(gaiaClaims.id,id)).get();
    if (!row) throw Error();
    return json({...receipt(row), guest:true});
  } catch { return json({error:"Your review could not be saved. You can retry the same claim."},503); }
}
