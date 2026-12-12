import { json, readJson } from "@/lib/claim-request";
import { digest, packet, targets } from "@/lib/survey-data";
import { claim, dashboard, protocol, QueueError, readReceipt, review } from "@/lib/survey-queue";

export const dynamic = "force-dynamic";
function failure(error:unknown) {
  if(error instanceof QueueError) return json({error:error.message},error.status);
  return json({error:"Queue storage is unavailable. Retry with the same assignment key."},503);
}
export async function GET(request:Request) {
  const params=new URL(request.url).searchParams;
  try {
    if(params.has("packet")) {
      const target=targets.find(t=>t.id===params.get("packet"));
      if(!target) throw new QueueError("Unknown observation packet.",404);
      return new Response(packet(target),{headers:{"Content-Type":"text/csv; charset=utf-8",
        "Content-Disposition":'attachment; filename="'+target.id+'.csv"', "X-Content-Type-Options":"nosniff"}});
    }
    if(params.has("receipt")) return json(await readReceipt(params.get("receipt")!));
    if(params.has("coverage")) {
      const view=await dashboard();
      return json({...view,recent:undefined});
    }
    return json(protocol);
  } catch(error) { return failure(error); }
}
export async function POST(request:Request) {
  const action=new URL(request.url).searchParams.get("action");
  if(!["claim","check","submit"].includes(action??"")) return json({error:"Unknown survey action."},400);
  let input;
  try { input=await readJson(request); }
  catch { return json({error:"Send a small same-origin JSON request."},400); }
  if(!input || typeof input.key!=="string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.key))
    return json({error:"Supply a random UUIDv4 assignment key."},400);
  try {
    const hash=await digest(input.key.toLowerCase());
    if(action==="claim") return json(await claim(hash,input.mode,input.method));
    return json(await review(hash,input,action==="submit"));
  } catch(error) { return failure(error); }
}
