import csv from "@/data/gaia.csv?raw";

export { csv };
export const dataset = "gaia-dr4-tic108425384-v1";
export const checksum = "85f3f683792628a392b1faa5ec7a6a244858028c6bb51f731f321578fa0106f9";
export const archive = "https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_photometry/ssec_dm_epoch_photometry.html";
export const sourceNames = ["Larch", "Maple"] as const;
export type Source = typeof sourceNames[number];
export const sources = {
  Larch: { id: "5611925043433965056", role: "TIC target" },
  Maple: { id: "5611925047741273472", role: "Neighbor" },
};
export const points = csv.trim().split(/\r?\n/).slice(1).map(line => {
  const [name,day,mag,sigma] = line.split(",");
  return { source:name as Source, day:Number(day), mag:Number(mag), sigma:Number(sigma) };
});
export const span = Math.max(...points.map(p => p.day));
export function median(values: number[]) {
  const s = [...values].sort((a,b) => a-b);
  const i = Math.floor(s.length/2);
  return s.length%2 ? s[i] : (s[i-1]+s[i])/2;
}
export const measurements = {
  Larch: points.filter(p => p.source === "Larch"),
  Maple: points.filter(p => p.source === "Maple"),
};
export const baseline = { Larch: median(measurements.Larch.map(p=>p.mag)), Maple: median(measurements.Maple.map(p=>p.mag)) };
export type Claim = { dataset: string; source: Source; period: number };
export type Check = {
  status: "Reproduced" | "Inconclusive" | "Rejected";
  reason: string;
  early: number; later: number;
  hits: number | null; falseAlarms: number | null; misses: number | null;
};
export type Receipt = Claim & { id: string; createdAt: number; check: Check };
export function parseClaim(raw: unknown): Claim {
  if (!raw || typeof raw!=="object") throw Error("Provide a dataset, source and period.");
  const { dataset:id, source, period } = raw as Record<string,unknown>;
  if (id!==dataset) throw Error("This observation packet is out of date. Reload the current packet.");
  if (source!=="Larch" && source!=="Maple") throw Error("Choose one of the two Gaia sources.");
  if (typeof period!=="number" || !Number.isFinite(period) || period<0.25 || period>100 || Number(period.toFixed(8))!==period) throw Error("Enter a period from 0.25 to 100 days, with up to 8 decimal places.");
  return { dataset, source, period };
}
export const prompt = "Analyze only these Gaia measurements. The two labels identify resolved stars. Determine which, if either, dims repeatedly and estimate the repeat period in days. Day is elapsed barycentric time. G is magnitude (larger means fainter). Sigma is the formal uncertainty in millimagnitudes. Check for alternative periods and insufficient coverage. Report your source, period and evidence. Use no external lookup or credentials.\n\n"+csv;
