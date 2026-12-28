# Gaia DR4 G at two frozen TESS clocks — 12 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Question:** does the Gaia source itself repeatedly dim at the early TESS-predicted primary or half-cycle times? Neither star has repeated primary fades or a clear half-phase eclipse at these early timings. Coverage is too sparse to rule out either eclipses or planets.

**Later timing update:** The [longer TESS baseline](../gaia-ep-subthreshold-20261212/RESULTS.md) gives a different prediction at old epochs. Replaying these same G visits with that TESS-only model puts two fades of TIC 441636652 in transit. [Revised test](../gaia-ep-subthreshold-20261212/inventory.jsonl#L953). This is a timing refinement, not additional Gaia observations.

## What was reused and what is new

Before retrieval, checked the project COVERAGE and RUNS, targets, reports and inventories and the newer live runs by TIC and Gaia ID. The [subthreshold screen](../gaia-ep-subthreshold-20261212/RESULTS.md) selected these DR4 sources by high Gaia EP classifier scores and measured TESS TGLC light curves. Both the box and timing versions (indices 0 and 1) passed its final-sector test. Reused its nominations, holdout and all-early refits from pixel-plan.json; no new TESS data. These are three versions of each clock on overlapping data, not three confirmations. Gaia and TESS are different instruments, but **Gaia informed target selection**: this check is not independent validation.

No prior G epochs for either ID found. Reused the [5329 partition index](../gaia-5329-resolved-20261208-naqq78d9/inventory.jsonl#L9), not that star's observations. Only new measurements: DR4 EpochPhotometry phot-g-minimal, via extract_product. Raw source rows, transit IDs, archive URLs and range receipts: [1137605346288223104](inventory.jsonl#L1) (33,790,769 bytes read) and [5694912989952329600](inventory.jsonl#L2) (30,574,019). [Frozen inputs and hashes](inventory.jsonl#L4) were recorded before retrieval.

## Fixed-window results

Each cell gives crossings/visits and median flux loss (ppt; positive = fainter). Widths are the original full TESS box widths. No search, rephasing or widening.

| TIC | period (d) | primary | half-cycle |
|---|---:|---:|---:|
| 441636652 box | 3.97205581 | 1/1 +16.64 | 2/2 −0.45 |
| timing | 3.97203940 | 1/1 +16.64 | 3/3 +0.94 |
| all-early | 3.97206900 | 1/1 +0.11 | 3/3 +0.90 |
| 270147538 box | 6.16003293 | 5/4 −0.31 | 7/4 −0.79 |
| timing | 6.15967459 | 5/3 −0.01 | 6/5 −0.21 |
| all-early | 6.15961142 | 5/3 −0.01 | 6/5 −0.21 |

**441636652** (TESS 20/26/40, held 47): 100 usable G crossings in 57 visits, BTJD −98.12 to 1842.14, robust baseline scatter 1.72–1.76 ppt. Transit 51341184733294677 (BTJD 522.82056) is the same fade in both original fits, only 4.6–4.8 minutes inside the box edge (half-width 0.05156 d). The all-early prediction puts it 11.5 minutes outside, instead catching a flat point near the other edge at BTJD 872.25358. These shifts are smaller than the 21.4 min early TESS timing RMS. No central measurement; neither confirm nor reject.

**270147538** (TESS 8/34, held 35): 153 usable G crossings in 49 visits, BTJD −38.19 to 1863.87, scatter 1.24–1.29 ppt. Transit 92112717867520146 (BTJD 1260.15427) is the only substantial primary fade (+3.83 ppt on the all-early clock). Other visits are flat, notably 125491254842241717 (BTJD 1863.79284), −0.07 ppt just 4.9 minutes from all-early centre, and BTJD 1136.92486, −0.72 ppt. This weighs against a repeatable, full-depth G dip at the predicted times, not a hard veto.

## Analysis record

Script (`check_ep_edge_gaia.py`) with argument `score` replays [scores and event IDs](inventory.jsonl#L5) offline; identical output verified. Finite G and time, at least five CCD observations; convert TCB to BTJD TDB. Visits split at gaps over one day. Baseline is median magnitude outside both centres by more than max(0.15 d, full width). Convert magnitudes to fractional flux losses and take medians first within, then across sampled visits. Scatter is 1.4826 × median absolute baseline loss. Minimal product lacks flux uncertainties; these are descriptive comparisons, not calibrated significance tests. A weak, displaced or missed secondary remains possible.
