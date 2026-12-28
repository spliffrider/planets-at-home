# TIC 441636652: is the light loss on the catalogue star?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 Dec 2026 CET. The [first test](../gaia-ep-subthreshold-20261212/RESULTS.md) found the TESS dips and independently recovered them at the same position in ZTF. A large object diluted by about 70% extra light fit the shape about as well as a single-star planet. Reuse its exact TESS-only psf_host ephemeris, ZTF measurements (same exposure IDs; no new light curve), [Gaia G visits](../gaia-ep-edge-gaia-20261212/RESULTS.md) and [stellar parameters](../tic441636652-star-20261212/RESULTS.md). No new detection implied. Checked project coverage, targets, inventories, aliases including 2MASS J08162455+7712290, and later live runs including the [pipeline audit](../tic441636652-tce-20261212/RESULTS.md).

New questions: does the ZTF position change when the flux drops? Is the eclipse colour consistent with a different luminous source? How far from the source can a neighbouring star bright enough to explain the signal hide in Pan-STARRS? Gaia transit-level BP/RP and IPD flags are new columns, shared visits. Aim to bound specific alternatives, not to infer a planetary mass from a transit shape.

The first Gaia neighbour query used G<20. A red source in a PS1 image prompted [a deeper 12″ cone](inventory.jsonl#L3) and [resolved ZTF observations of the neighbour](inventory.jsonl#L5). These do not add target observation nights. Reuse 2,422 quality g and r rows from the [previously downloaded ZTF file](../gaia-ep-subthreshold-20261212/inventory.jsonl#L42) and examine the 254 unused quality **i** rows within the same download, with positions for all. Compare all three colours at the fixed psf_host ephemeris, no optimization on ZTF. Check both season and field intercepts. The source-environment lookup returned zero rows, which by itself gives no exclusion limit.

## Result: the resolved neighbour is too faint in g and r

The dip is consistent with light lost at or near TIC 441636652 (Gaia DR4 **1137605346288223104**). The data do not distinguish the catalogue star from a sufficiently close blend or establish a planetary mass.

Code (`check_441636652_blend.py`) · [fits, uncertainties and exposure IDs](inventory.jsonl#L2). Fix the [TESS-only period, centre and duration](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) at 3.97196271484 d, BJD TDB 2459639.86295745 and 3.55583 h. Fit a trapezoid to brightness and position, allowing seasonal offsets by ZTF object ID, time trends, airmass and sine/cosine terms at the sidereal-day frequency (an hour-angle proxy). Errors use the larger of formal and night-cluster estimates. Positive magnitudes mean fading; positions are changes in the measured centroid, not inferred companion separations.

| ZTF | In-window points / cycles | Primary (mmag) | East (mas) | North (mas) |
|---|---:|---:|---:|---:|
| g | 50 / 32 | 18.43 ± 2.30 | +3.2 ± 7.5 | +4.1 ± 11.5 |
| r | 50 / 30 | 16.64 ± 2.01 | −7.6 ± 6.7 | −4.8 ± 8.1 |
| i | 17 / 12 | 16.11 ± 4.49 | +25.0 ± 12.1 | −1.9 ± 16.7 |
| Common g+r+i | 117 / 47 | 17.28 ± 1.43 | +0.3 ± 4.8 | −1.1 ± 6.3 |

No consistent centroid shift across bands. The i-only eastward shift is marginal and not repeated in g or r. The common depth is 16.97 mmag before the 6σ residual cut and 17.35 mmag with object-only intercepts. These fits share the same data.

The [7.35″ red neighbour](inventory.jsonl#L3), Gaia DR4 **1137605346287168512**, shows a weak fitted fade of 96.8 ± 44.7 mmag in r and 39.7 ± 35.6 mmag in i; no usable g-only fit. Even a total eclipse could remove only about **0.22% in g and 0.44% in r** of the pair's combined light at the [Pan-STARRS flux ratios](../tic441636652-ps1-20261212/RESULTS.md), versus **1.68% and 1.52%** measured by ZTF, assuming comparable passbands and ordinary flux mixing. The neighbour contributes more in redder bands. The same imaging study recovered 1.5% replicas at all 16 angles in i and z at 2.5″, 3″, 4″ and 5″; closer blends remain possible.

## Gaia colours: two shared visits

[DR4 epoch photometry](inventory.jsonl#L8) matches all 100 earlier G transit IDs. Relative to each band's median more than 0.2 d from primary, transits **45192728021705681** and **51341184733294677** give G **+17.55, +18.18** mmag, BP **+26.83, −13.47** and RP **+7.54, +12.26**. Robust out-of-window scatter is 1.87, 10.94 and 6.51 mmag respectively. BP changes sign; two noisy colour samples cannot establish achromaticity. Gaia informed selection. The [astrometry of these same crossings](../tic441636652-astrometry-20261212/RESULTS.md) shows no unusual displacement, subject to Gaia's window response. The [published 0.276 d variable](../tic441636652-priors-20261212/RESULTS.md) is a different star about 69″ away.
