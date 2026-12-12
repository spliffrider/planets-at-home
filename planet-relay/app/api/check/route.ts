import { json, readClaim } from "@/lib/claim-request";
import { verify } from "@/lib/verify";
export async function POST(request:Request) {
  try { return json(verify(await readClaim(request))); }
  catch(error) { return json({error:error instanceof Error?error.message:"Invalid claim."},400); }
}
