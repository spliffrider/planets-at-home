import type { Receipt } from "@/lib/gaia";
const key="planets-demo-gaia-receipts-v1";
export function localHistory():Receipt[] {
  try {
    const data=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(data)?data.filter(v=>v && /^[a-f0-9]{32}$/.test(v.id)&&v.check):[];
  } catch {return [];}
}
export function remember(r:Receipt) {
  try {localStorage.setItem(key,JSON.stringify([r,...localHistory().filter(x=>x.id!==r.id)].slice(0,100)));} catch {}
}
export const receiptLink=(id:string)=>"/reviews?id="+encodeURIComponent(id);
