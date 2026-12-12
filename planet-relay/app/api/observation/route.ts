import { archive, checksum, csv, dataset, prompt, sourceNames, span } from "@/lib/gaia";
export function GET(request: Request) {
  const format=new URL(request.url).searchParams.get("format");
  if (format==="csv" || format==="prompt") return new Response(format==="csv"?csv:prompt,{headers:{
    "Content-Type":format==="csv"?"text/csv; charset=utf-8":"text/plain; charset=utf-8",
    "Content-Disposition":'attachment; filename="gaia-tic108425384.'+(format==="csv"?"csv":"txt")+'"',
    "X-Content-Type-Options":"nosniff",
  }});
  return Response.json({ dataset, field:"TIC 108425384", surveyQueue:"/api/queue", sources:sourceNames, spanDays:span, csv:"/api/observation?format=csv", sha256:checksum, archive, check:"/api/check", contribute:"/api/reviews", periodDays:{min:.25,max:100,decimalPlaces:8} });
}
