# TIC 441636652 — are there independent TESS epochs after sector 74?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No new observed sector found.** Nominal and aberration-adjusted predictions put the next on-silicon visits in sectors **119 and 125**, both in the future. No new flux was downloaded or tested. No conclusion about the companion follows.

## New coverage check and reuse

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia DR2/3/4 **1137605346288223104**, 2MASS J08162455+7712290, [aliases](../tic441636652-star-20261212/RESULTS.md), products and sectors. Previously: [40 primary windows](../tic441636652-timing-20261212/RESULTS.md) from TGLC sectors 20, 26, 40, 47 and TESSCut sectors 53, 73, 74. Reuse the [12 December TESSCut sector response](../gaia-ep-subthreshold-20261212/inventory.jsonl#L420): only those seven plus sector 60. The [pixel study](../gaia-ep-subthreshold-20261212/RESULTS.md) found no target image in sector 60.

- The [TGLC file ledger](../gaia-ep-subthreshold-20261212/inventory.jsonl#L802) includes a 404 for S53; those observations are already in the TESSCut analysis. The current [MAST TGLC release table](https://archive.stsci.edu/hlsp/tglc) extends through S55. No TGLC rerun would add later passages.
- Verified the [exact TIC inventory](../tic441636652-tce-20261212/inventory.jsonl#L26) and [72″ SPOC/TESS-SPOC/QLP search](../tic441636652-tce-20261212/inventory.jsonl#L23) completed and were untruncated. Only TASOC S26 (obsid 103205630) in the former, zero time series in the latter. See [earlier product checks](../tic441636652-tce-20261212/RESULTS.md). A new reduction is not new transit coverage.
- **New test:** project the [DR4 position](../tic441636652-star-20261212/inventory.jsonl#L28) onto the focal plane for all tess-point 0.9.5.post1 pointings including 1–134. With and without approximate aberration the only hits are 20/26/40/47/53/73/74/119/125. In 60 the nearer CCD projects to x=−7.8 in zero-based science coordinates. In 126 x=2128.2 is outside the 2048-pixel science width. The [NASA sector schedule](https://heasarc.gsfc.nasa.gov/docs/tess/sector.html) places the current observation in S111. Thus no independent full-frame opportunity from 75 to date, including sectors not yet in TESSCut. Predictions may change with pointing revisions.

## Frozen future check, not a detection

Use the [previous PSF-host geometry](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714): BTJD TDB = 2639.86295744664 + 3.97196271484 × cycle, duration 3.556 h. [Forecast and provenance](inventory.jsonl#L2) · offline script (`check_newtess441.py`).

| Nominal sector window | Camera / CCD | Cycles | First to last predicted midpoint (BTJD) |
|---|---|---|---|
| 119: 3–29 July 2027 | 4 / 3 | 491–497 | 4590.09665–4613.92843 |
| 125: 14 December 2027–11 January 2028 | 1 / 1 | 533–539 | 4756.91908–4780.75086 |

Each window has seven nominal midpoints before downlinks, gaps, attitude changes or edge cuts. Calendar boundaries are approximate; use the timestamps in delivered observations. Other archived fits on the same data predict offsets of roughly −3 to +8.5 minutes, not a predictive confidence interval. Score the frozen primary template and phase-displaced controls before any clock refit. Then measure a sector displacement and repeat stability checks against alternate reductions. A longer timing baseline can test clock drift and transit recurrence; another single-band dip does not identify a planet or resolve a tight luminous companion. No ongoing monitoring or outreach.
