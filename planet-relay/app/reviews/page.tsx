import { Footer, SiteHeader } from "../site-header";
import { ReviewList } from "./review-list";
export const dynamic = "force-dynamic";
export default function Page(){return <><SiteHeader active="reviews"/><main id="main"><ReviewList/></main><Footer/></>;}
