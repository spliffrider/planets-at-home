# Gaia DR4 G at the three frozen reserve TESS predictions

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **TIC 357497707 has the strongest match: the three faintest of 106 usable Gaia crossings all fall in three predicted primary windows. TIC 353301311 also dims twice on time, but has deeper off-window fades. TIC 195156650 is inconclusive.** These are timing matches, not a planet classification or localization within a Gaia source. No outreach.

## What is new

Checked the project COVERAGE, RUNS, targets, reports and inventories and latest live files by exact TIC and Gaia DR4/DR3 IDs. The [reserve run](../gaia-ep-reserve-20261212/RESULTS.md) reused the [earlier classifier screen](../gaia-ep-subthreshold-20261212/RESULTS.md); it measured TGLC light curves, not Gaia G epochs. No earlier epoch downloads for these IDs found. Here we ask whether the same Gaia source repeatedly fades at the TESS prediction. The Gaia EP classifier informed target selection: **not blind validation**. TESS aperture and PSF reductions share pixels, and the original holdout sectors are now included in the TESS-only prediction.

Reused the [Gaia epoch partition index](../gaia-5329-resolved-20261208-naqq78d9/inventory.jsonl#L9) and [edge-run method](../gaia-ep-edge-gaia-20261212/RESULTS.md), not those stars’ data. [Frozen inputs and hashes](inventory.jsonl#L6) saved before retrieval; only the **refit** in [followup.json](../gaia-ep-reserve-20261212/inventory.jsonl#L1087) was evaluated, using its full precision. No clock selection, timing adjustment, widening, new TESS data or alternative archive. Only new observations read: Gaia DR4 EpochPhotometry minimal G columns, exact IDs below, with unique transit IDs and byte-range receipts. The DR3 and DR4 source numbers agree in the existing cross-match.

| TIC | Gaia source / rows | TGLC training → held | Period (d) | Centre (BTJD) | Width (d) |
|---|---|---|---:|---:|---:|
| 353301311 | [3451888275478143232](inventory.jsonl#L3) | 19,43,44 → 45 | 6.5520735456 | 1822.370564 | 0.17875 |
| 357497707 | [1317934702171679616](inventory.jsonl#L1) | 24,25,51 → 52 | 3.0079037469 | 1957.941649 | 0.103125 |
| 195156650 | [3378014013353101696](inventory.jsonl#L2) | 43,44 → 45 | 5.0441701005 | 2476.949059 | 0.103125 |

## Fixed-window results

[Scoring and events](inventory.jsonl#L8) · [primary ranks and timing uncertainty](inventory.jsonl#L5) · [outside baseline](inventory.jsonl#L7). Positive values are fainter, in parts per thousand of flux (ppt). Each primary measurement is a separate visit. Half-cycle column gives crossings/visits and median visit loss.

| TIC | Usable crossings/visits | Baseline scatter | Primary losses | Half-cycle |
|---|---:|---:|---|---|
| 353301311 | 74/34 | 1.15 | +17.55, +19.44 | 3/3, −0.15 |
| 357497707 | 106/56 | 1.80 | +15.88, +5.65, +13.57 | 6/5, −0.79 |
| 195156650 | 68/33 | 1.78 | +3.57, −0.96 | 2/2, −1.28 |

- **357497707:** offsets from centre +0.02, +66.51 and −44.42 minutes, with half-width 74.25 min. The shallowest is closest to the window edge. The deepest is at BTJD 857.048890, transit 69822381072770604. Strong evidence for recurrence at this period; blending and eclipsing stars remain possible.
- **353301311:** offsets +108.24 and −5.17 minutes, half-width 128.70 min. These are only the fourth and third faintest measurements. Outside both guard windows, +31.41 ppt at BTJD 1583.34000 and +28.72, +12.64 at 1770.54838, 1770.62239 warrant caution. These extra fades are not assigned a cause here.
- **195156650:** both measurements are near edges (±58 min), and the existing TESS covariance propagated to cycles −475 and −437 gives nominal centre uncertainties of 234 and 216 min versus a 74.25 min half-width. No useful veto. None of the three stars shows repeated large half-cycle drops; sparse coverage cannot rule out displaced or shallow secondaries.

Script (`check_ep_reserve_phot.py`) with argument **score** runs the original scorer (`check_ep_edge_gaia.py`) offline. Require finite G and time and ≥5 CCD measurements. Convert Gaia TCB to BTJD TDB. Visits split at gaps >1 day. Use |offset| < width/2 at primary and half phase, with baseline median magnitude outside both centres by >max(0.15 d, width). Convert to fractional loss; scatter is 1.4826 times median absolute baseline loss. No flux uncertainty columns or formal significance test. Post-score ranks and propagated timing uncertainty are descriptive only.
