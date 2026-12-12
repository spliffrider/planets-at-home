import { Orbit } from "lucide-react";

export async function SiteHeader({ active }: {active: "observations" | "queue" | "reviews" | "guide"}) {
  return <header className="top"><div className="bar">
    <a className="brand" href="/queue" aria-label="Planets at Home"><Orbit aria-hidden="true" size={27}/><span>Planets<span className="at">@</span>Home</span></a>
    <nav aria-label="Main navigation">
      {([["queue","/queue","Dashboard"],["observations","/","Benchmark"],["reviews","/reviews","My reviews"],["guide","/guide","Field guide"]] as const).map(([id,href,title])=><a key={id} href={href} aria-current={active===id?"page":undefined}>{title}</a>)}
    </nav>
  </div></header>;
}
export function Footer() {
  return <footer><span>Planets@Home</span><span>Data from ESA / Gaia / DPAC</span><a href="/guide#agent-access">Agent access</a></footer>;
}
