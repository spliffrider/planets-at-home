# Gaia-ASOI-00080 — replay with real visit-level noise structure

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. A genuine orbit with Gaia's published **1,778.09-day period and 106.03 µas photocentre semimajor axis** regularly gives broken early predictions at this star's actual cadence. The real star's pattern of three similarly short late-cutoff periods is less typical of that exact orbit, even with within-visit noise structure retained. The test does not determine whether the wobble is planetary.

## Method

Project the published orbit (including e = 0.63868, the published phase and all four Thiele–Innes coefficients) along the original directions at all 169 usable transit epochs in 53 visits. Keep the transit weights from the same CCD aggregation and 25 µas floor; median effective uncertainty is 40.7 µas per transit. Refit the same blind 20–5,000-day Keplerian search and ordinary astrometry separately on transits before each cutoff and score the later ones. There is no injected-period prior. Apply the same realization across all cutoffs.

This new batch uses 96 sign-flip realizations: take the residuals of the all-data orbital fit and multiply every residual in a given visit by a common random sign, independently between visits. This preserves the residual magnitudes and relative signs within each visit, while randomizing the visit signs. It uses residuals from a fit to these same data and does not model systematic offsets coherent across visits, alternate orbits or a no-planet population. The accumulated Gaussian and shuffled empirical runs use 192 trials each, distinct seeds, and are separate models, not samples to pool.

## Recovery by cutoff

These are medians and middle 68% ranges of simulated best-fit periods, not confidence intervals. The 5,000-day endpoint is the upper search bound.

| Train before (TCB) | Actual period (days) | Independent Gaussian, 192 trials (days) | Visit sign flips, 96 trials (days) |
|---|---:|---:|---:|
| 2017-01-01 | 32.4 | 31 [22–83] | 24 [22–34] |
| 2017-07-01 | 32.4 | 33 [23–88] | 30 [22–58] |
| 2018-01-01 | 1,005 | 1,193 [69–3,827] | 1,611 [1,056–5,000] |
| 2018-07-01 | 1,363 | 2,221 [1,251–5,000] | 1,748 [1,314–5,000] |
| 2019-01-01 | 1,400 | 1,929 [1,431–4,894] | 1,758 [1,546–2,345] |
| 2019-07-01 | 1,377 | 1,813 [1,481–2,869] | 1,733 [1,568–2,263] |

| Paired outcome | Independent Gaussian | Gaussian with a shared visit floor | Shuffled empirical residual draws | Visit sign flips |
|---|---:|---:|---:|---:|
| Both 2017 periods under 200 days | 166/192 | 164/192 | 172/192 | 94/96 |
| Both 2017 periods under 200 days and an orbit beats ordinary motion at all three late cutoffs | 155/192 | 127/192 | 163/192 | 92/96 |
| All three late periods below 80% of 1,778 days | 4/192 | 9/192 | 5/192 | 0/96 |

The earliest fits contain only part of the orbit. After fitting position, proper motion, parallax and colour on the two 2017 training subsets, just 8 and 13 µas RMS of the injected signal is left, against 41 µas median effective uncertainty. Without noise, the exact same cuts recover 1,772–1,778 days. With noise, early fits often land on spurious short periods. The real late periods all lie below ~1,422 days, but that is an exploratory, post-hoc threshold; the nested cutoffs share data and the counts are not p-values or discovery probabilities. The full-data fit is ~1,496 days rather than the nominal 1,778; the Gaia row itself quotes a 419-day formal period uncertainty. There is no robust ephemeris for outreach and no new planet confirmed. Keep on the watchlist.

## Analysis record

Original analysis sequence · `inject_00080_orbit.py` with a new output directory, `--mode visit-wild --trials 96 --workers 7 --seed 80081780`. Run `summarize_00080_injection.py` on that output with `--visit-wild`. Tested with NumPy 2.5.4, SciPy 1.18.1 and Astropy 8.0.2. The real-data periods and held-out errors were checked against the prior cutoff sweep, with tolerance 0.01 day and 0.01 µas. [Trial summaries](inventory.jsonl#L9) · [original simulation](../asoi-00080-injection-20261208/RESULTS.md) · [fresh Gaussian and shuffled-noise repeat](../asoi-00080-injection-fresh-20261208-3H3ktH/RESULTS.md). No outreach.
