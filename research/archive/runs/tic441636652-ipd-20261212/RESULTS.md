# TIC 441636652: a scan-angle warning, not a resolved blend

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **No clear scan-axis pattern in the formal image-location uncertainties.** There is a small angle-dependent variation in G, sensitive to how three unusual measurements are handled. It is not independent of Gaia's catalogue image statistic and cannot identify, exclude or measure a close companion.

## Reuse and scope

Checked project coverage, targets, reports and inventories and newer live runs by TIC, Gaia DR4 **1137605346288223104**, 2MASS J08162455+7712290 and [other aliases](../tic441636652-star-20261212/RESULTS.md). No downloads. Reuse the [epoch astrometry](../tic441636652-astrometry-20261212/inventory.jsonl#L2), [photometry](../tic441636652-blend-20261212/inventory.jsonl#L7) and exact [TESS-predicted crossings](../tic441636652-astrometry-20261212/inventory.jsonl#L7). The [earlier astrometric test](../tic441636652-astrometry-20261212/RESULTS.md) asked if the position changed during the dips. **New question:** is there a persistent orientation-dependent image signature outside those visits, as might occur for the [unresolved blend hypothesis](../tic441636652-triple-20261212/RESULTS.md)? No positions, proper motions or accelerations fitted.

The [DR4 source](../tic441636652-star-20261212/inventory.jsonl#L28) has ipd_gof_harmonic_amplitude 0.17419, phase 42.57°, ipd_frac_high_gof 1, multi-peak and odd-window fractions 0. The overlapping [DR3 release](../tic441636652-star-20261212/inventory.jsonl#L31) lists 0.02007 and 12.21°. Differences across releases are not evidence of physical change. **None of 106** DR4 astrometric crossings has the blended or multipeak flag. All 100 photometric xp_ccd_info_flags pairs are [0,0]. These are not completeness guarantees. The cached astrometry provides ipd_error_al in mas, **not** per-scan fit goodness, width or detector pixels; the following is a proxy check, not a reconstruction of the catalogue statistic.

## Outside-eclipse scan test

Code (`check_ipd441_angles.py`) · [IDs, columns, flags, hashes, fits and controls](inventory.jsonl#L2). Exclude entire visits containing 45192728021705681 and 51341184733294677, including companions 45196820277007830 and 51345277033160792. Visits split at gaps >1 day. Take the median positive formal along-scan error across ≥5 ungated AF CCDs per class-2 crossing. Strict mode requires AGIS use, CCD flags 0 or 8192 and no blend/multi-peak flag. Broader checks retain all accepted or all usable samples. Use one weight per visit divided across its crossings.

Regress 100 ln(median error in mas) or calibrated G in mmag against cos(2θ), sin(2θ), allowing for field of view, zeta, time, across-scan rate and rate squared. θ is the recorded scan position angle. Report semi-amplitude and angle of maximum. Train on one half and score the other, then reverse; positive gain means lower held-out squared error than the same nuisance fit without angle. Visits stay intact. The sign diagnostic compares the angular improvement to 9,999 whole-visit random signs on nuisance-only residuals. Conditional on the model and symmetric residuals, not an astrophysical false-alarm probability.

| Measure | Crossings / visits | Semi-amplitude | Peak axis | Chronological gain | Alternating gain |
|---|---:|---:|---:|---:|---:|
| Formal uncertainty, strict | 90 / 52 | ≈0.35% | 1.9° | −5.7% | −20.3% |
| Formal uncertainty, broadest | 92 / 53 | ≈0.39% | 94.3° | −0.1% | −8.4% |
| G, strict, all retained | 90 / 52 | 1.43 mmag | 28.7° | −8.0% | +0.8% |
| G, after removing three extremes | 87 / 51 | 0.89 mmag | 45.0° | +20.1% | +2.6% |

The strict uncertainty fit uses 774 CCD samples; 84.5% of sign replays score at least as well. Its two time halves peak at 121° and 9°. In five [cached comparisons](inventory.jsonl#L2) of broadly similar colour or brightness the strict amplitudes range from 0.17% to 1.20%. These are heterogeneous targets, not verified singles. The [flagged positive comparison HATS755-013](../hats755-013-gaia-blend-20261208/RESULTS.md) has 59/91 blended and 9/91 multi-peak flags; no strict fit. In broad mode, it shows 1.98% at 92.7° and held-out gains of 13.1% and 15.7%. One obvious case does not calibrate sensitivity to closer or fainter pairs.

## Why keep the warning?

[Post-hoc G sensitivity](inventory.jsonl#L3) · [comparison values](inventory.jsonl#L4) · code (`check_ipd441_brightness.py`). Removing three points beyond five scaled median absolute deviations (transits 102315801786201529, 107521401865381195 and 124284020175577483) gives a G maximum near the reported DR4 image-fit phase. The sign tail falls from 6.14% to 0.88%, **after inspecting the data**. Removing their whole visits reduces chronological gain to 2.6%; capping the extremes instead gives −0.3%. These shared-data cuts precede the splits, so are diagnostics only.

With the same clipping, [TIC 144820018](../tic144820018-blend-retry-20261210/RESULTS.md) also has 0.78 mmag at 74.8° versus catalogue 74.5° with no blend flags. TOI-7637 and TROI-00976 each show 0.34 mmag, while HATS755-013 in broad mode has 17.51 mmag at 90.6° versus 87.1°. Angle agreement does not tell us the cause. The [known 7.35″ neighbour](../tic441636652-blend-20261212/inventory.jsonl#L3) itself lies near PA 38.74°. No detector-window model here attributes the effect to that neighbour, a closer source or calibration. The [Pan-STARRS test](../tic441636652-ps1-20261212/RESULTS.md) remains a separate constraint. No angular separation, flux ratio, mass or binary identification from this check.
