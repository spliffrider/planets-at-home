import { parseClaim } from "./gaia";

export const json = (data:unknown,status=200) => Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});

export async function readClaim(req:Request) {
  return parseClaim(await readJson(req));
}

export async function readJson(req:Request) {
  const origin=req.headers.get("origin");
  if (origin && origin!==new URL(req.url).origin) throw new Error("Open this page on the observatory’s own site.");
  if (req.headers.get("content-type")?.split(";")[0]!=="application/json") throw Error("Send the claim as JSON.");
  const reader=req.body?.getReader();
  if (!reader) throw Error("The claim is empty.");
  const decoder=new TextDecoder();
  let bytes=0, body="";
  while (true) {
    const {value,done}=await reader.read();
    if (done) break;
    bytes+=value.byteLength;
    if (bytes>1024) { await reader.cancel(); throw Error("The claim is too large."); }
    body+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(body+decoder.decode());
}
