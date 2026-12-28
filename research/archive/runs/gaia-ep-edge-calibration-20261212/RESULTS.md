# Gaia EP edge screen: would a 3.91-day dip transfer to the final sector?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **17 of the first 30 targets recovered the synthetic signal at the right period and held timing.** One lacked usable final-sector measurements, leaving 29 testable. Supplying the true clock directly would pass the depth and event checks in 26 of those 29. Failing the search does not rule out a comparable signal.

## What this checks

The [source search](../gaia-ep-subthreshold-20261212/RESULTS.md) tested real light curves. Here the question is how often a specified dip added to those same curves survives both early period finding and prediction across the gap. This retrospective diagnostic began after [the main holdout](../gaia-ep-subthreshold-20261212/inventory.jsonl#L716) was saved. No new observations. The period is patterned after the [earlier TIC 144820018 lead](../gaia-ep-refined-20261208-bk5cw0ir/RESULTS.md); no observations of that star were added.

Checked the project target lists, reports, inventories and newer live reports and receipts for the first 30 DR4/DR3 IDs and TIC aliases. Use exactly the first 30 in [the frozen, vetted order](../gaia-ep-subthreshold-20261212/inventory.jsonl#L653), with no substitutions. Reuse 114 [cached TGLC files](../gaia-ep-subthreshold-20261212/inventory.jsonl#L969); verify each hash, DR3 header and sector. Reuse the [original training and held split](../gaia-ep-subthreshold-20261212/inventory.jsonl#L754) and verify the code and input digests. Of 84 earlier sector files, 83 pass the sampling cut. TIC 340177531 has zero usable bins in the final sector (37); it is not a rejection.

Code (`check_ep_edge_calibration.py`) · [all epochs, periods, sectors, event counts, scores and digests](inventory.jsonl#L2) · unchanged search (`check_ep_subthreshold.py`). One randomized epoch per target, BTJD 1300 + 3.91076 × U[0,1), NumPy default generator seed 144820018. Multiply both calibrated aperture and PSF fluxes by a 0.9% trapezoidal dip every 3.91076 d, first-to-last contact 0.12 d, ingress and egress each 18% of the duration. Average nine points across one median native cadence. Inject before the original binning and detrending but after image extraction and pipeline corrections. The two channels share photons.

Use the original `nom` on earlier aperture data only. Score every nomination with the unchanged `metrics` and `passed` on the last sector. Count a target once if the **same** nomination passes, is within 0.5% of the injected period and predicts every jointly covered injected centre in the last sector within 0.06 d, with at least three centres. Coverage uses the original event and local baseline requirements in both channels. In a separate diagnostic supply the exact period, epoch and width to the same event, depth and score cuts; this bypasses the period search and is not an independent recovery.

| Gap from last training point to first held aperture point | Testable | Exact clock passes | Near-period nomination | Also on time | Also passes |
|---|---:|---:|---:|---:|---:|
| ≤365 d (observed 1.5–301 d) | 18 | 17 | 16 | 16 | 15 |
| >365 d (observed 686–714 d) | 11 | 9 | 10 | 3 | 2 |
| Total | 29 | 26 | 26 | 19 | 17 |

The two columns totalling 26 need not contain the same targets. Timing refinements recover all 17; box fits alone recover 14. One recovered target also passes at aliases; these are not additional recoveries. For TIC 250197882 a 3.910475 d refined period misses by up to 0.055 d across the gap. The predicted aperture depth falls to 3.72 parts per thousand versus 8.69 in training, below the 45% threshold. At exact timing the held depth is 8.37.

**Coverage bias:** this is a ranked sample from incomplete sky queries, not a random sample. Nine of eleven long-gap stars also have only one training sector. Across both groups, one training sector gives 3/11 recovered, multiple sectors 14/18. These counts do not isolate gap length from training span, noise or coverage. One phase, one shape and equal fractional losses in both extractions do not model crowding, upstream signal removal, grazing geometries or a planet population. Do not extrapolate these fractions to all targets or treat them as discovery probabilities.
