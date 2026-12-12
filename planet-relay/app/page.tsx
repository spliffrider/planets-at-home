import { SiteHeader, Footer } from "./site-header";
import { Observatory } from "./workspace";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <><SiteHeader active="observations"/><main id="main"><Observatory/></main><Footer/></>;
}
