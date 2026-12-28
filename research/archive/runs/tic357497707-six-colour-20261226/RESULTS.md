# TIC 357497707 · Can Gaia colours distinguish the six projected pairs?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **None of the six paths is reliably excluded by BP and RP.** For the three known eclipse crossings the predicted mean change in BP−RP is +0.16 millimagnitudes (mmag) for a dark transit of the bright star and +1.83 to +2.03 mmag for the six projected pairs, relative to their unlensed light. The empirical scatter of the three-crossing mean colour is 3.74 mmag. This cannot determine companion mass.

[Predictions and fits](inventory.jsonl#L5) · [Sensitivity](inventory.jsonl#L6) · [Comparison-star trials](inventory.jsonl#L3) · [Selection of the six paths](../tic357497707-af-controls-20261226/RESULTS.md)

## Data and method

Checked the project coverage guide, run log, diary, TESS targets and recent work on TIC 357497707 and Gaia 1317934702171679616. Reused the [Gaia epoch colours and XP spectra](../tic357497707-colour-20261212/RESULTS.md), comparison-star photometry, [TESS shapes](../gaia-ep-reserve-shape-20261212/RESULTS.md), [projected binary](../tic357497707-blend-20261212/RESULTS.md) and [original trajectories](../tic357497707-paths-20261226/inventory.jsonl#L4). Verified observation hashes and source IDs. No downloads or new observations. Gaia G contributed to the selection, timing and masks. Only BP and RP magnitudes enter the new fits. The visits overlap the prior tests.

[analyse.py](inventory.jsonl#L2) uses the frozen TESS clocks. At the individual BP and RP times, compute primary eclipse loss L with quadratic limb coefficients (0.55, 0.20) and (0.31, 0.24), as in the earlier colour check. With foreground flux fraction C, eclipsed star fraction F and point-lens magnification A, the total relative flux is C + A × (1 − C − F × L). The flex-projected-360 background pair supplies 26.56% of BP and 23.76% of RP. Both components receive the same magnification at the crossing time. Use the existing relative motions, parallax and Gaia factors, with Earth as a proxy for one missing factor outside eclipse. For the dark transit use 1 − L from the single-host fit. No internal binary motion or wavelength-dependent lens model.

Keep the three preselected events and 68 earlier off-eclipse controls with transit processing 564 and paired XP codes 15360 or 15488. Also exclude controls within 0.12 d of the projected secondary at phase 0.647654. Fit H + q(B − H), with q = 0 for the dark transit and q = 1 for a projected pair. Use inverse formal variance weights and separate offsets, telescope differences, processing differences and linear drifts for each band. Take the largest error from formal propagation and deleting one visit, half-year or year at a time, keeping both channels together. Visits split at gaps above one day. The signed gaps below are (1 − q) divided by that error. They are descriptive and share inputs.

| Grid index | Raw, 71 crossings | Field, 71 | Same row, 50 | Field, 68 off-eclipse only |
|---|---:|---:|---:|---:|
| 14640 | 2.02 | 1.63 | 0.39 | 1.55 |
| 14648 | 1.80 | 1.71 | −0.22 | 1.46 |
| 14653 | 1.22 | 1.13 | 0.94 | 1.28 |
| 14661 | 1.18 | 1.08 | −0.14 | 0.96 |
| 14674 | 0.77 | 0.75 | 0.17 | 0.83 |
| 14687 | 0.67 | 0.67 | 0.72 | 0.79 |

Use 21 of the 23 previous G comparison stars with at least ten paired BP/RP matches and robust scatter below 12 mmag in both channels. Subtract the median change of at least four comparisons in the same telescope within 35 seconds, or two on the same row. The three eclipse crossings have 10, 12 and 16 field matches. The same-row test misses the first event. Comparison processing may differ from the target. Restricting the target to its eclipse processing codes gives 41 crossings and a maximum field gap of 1.92. A common ±3 minute clock shift and four limb variants changing each band by ±(0.12, −0.04) give a largest raw gap of 2.25.

## What the three eclipses can tell us

Match telescope and processing codes to 21, 21 and 17 controls respectively. Form 6,514 ordered trios separated by over a day, comparing each control with the same group's median excluding ±1 day. These trios reuse exposures. The observed mean colour shift is +2.62 mmag relative to median colours, or +3.68 mmag when subtracting the two band medians separately. The earlier +2.40 used median colours before excluding possible secondary eclipses. For the separate-band estimator the central 95% of control trios spans −7.07 to +7.92 mmag. The instrumental XP spectrum sum and core colours have scatter of 17.0 and 16.4 mmag and share photons with BP/RP.

[sensitivity.py](inventory.jsonl#L7) adds each model's predicted crossing changes relative to its median predicted control level to the control residuals. Use both bands and assign each trial to the nearer model in units of control scatter. Correct assignments range from 53–61% for simulated host transits and 71–74% for pairs without field correction. Field correction changes those ranges to 68–79% and 51–59%. Distinguishing the two cases from three visits is unreliable.

## Outlier check

Five off-eclipse crossings deviate by over 15 mmag from a raw band median, all with XP codes 15488. An exploratory 15 or 20 mmag cut on each band's host-subtracted deviations puts **14640** at 3.33 or 3.24 errors with field correction. Cuts of 12 or 30 mmag reduce this to 2.98 or 2.48. Without field correction none reaches three. [placebos.py](inventory.jsonl#L4) removes each comparator in turn. At the 15 mmag cut the 14640 gap ranges from 2.74 to 3.70. Injecting each path into each comparator's measured noise at the available target times gives no gap above three for those synthetic pairs. The tests share reference stars and assume target weights. The dependence on calibration and outlier cuts prevents a stable rejection. Do not combine these scores with G, XP or other measurements as independent evidence.

## Offline reproduction

The three analyses reproduced their stored JSON files byte for byte. They used Python 3.14 with batman-package 2.5.2, setuptools 84.2.1, SciPy 1.18.1, Astropy 8.0.3, NumPy 2.5.5 and pyarrow 26.0.1.

Module records in execution order

[analyse](inventory.jsonl#L2) → [sensitivity](inventory.jsonl#L7) → [placebos](inventory.jsonl#L4)
