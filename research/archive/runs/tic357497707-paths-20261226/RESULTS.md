# TIC 357497707 — Replaying all 35 projected paths

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **Two paths consistently predict more brightening than the uncorrected Gaia fluxes show.** One other path predicts a larger shift than the measured positions support. Comparison with neighbouring stars adds a stronger constraint on image broadening. See the [combined assessment](../tic357497707-af-controls-20261226/RESULTS.md) and [per-path table](../tic357497707-af-controls-20261226/inventory.jsonl#L107).

## Which 35?

The [earlier motion run](../tic357497707-motion-20261226/RESULTS.md) retained counts and three examples. The [reconstruction](inventory.jsonl#L5) verifies the original input hashes and replays all 17,920 reference trials. The initial brightness, off-eclipse positions and three eclipse shifts leave 4,577. Of these, 168 pass at least one width screen and 35 pass all four. I checked the three saved examples against the reconstructed list. The [35 rows](inventory.jsonl#L4) are simulated initial offsets for a single background binary model. Each motion comes from a field star used as a template. None is a detected neighbour at that separation.

| Gaia DR4 motion template | East, north relative motion (mas/year) | Paths |
|---|---:|---:|
| 1317922779342350464 | +2.279, +7.668 | 8 |
| 1317947965030602368 | +2.066, +8.596 | 2 |
| 1318030462762164608 | +4.794, −0.763 | 25 |

The [projected model](../tic357497707-blend-20261212/RESULTS.md) uses 25.50% of Gaia G light from the eclipsing pair, distances of 545 and 1,459 pc, differential parallax −1.15 mas and Einstein radius 2.87 mas. The reference epoch is J2017.5. Indices refer to the zero-based original grid. The grid was selected using the target itself. Counts have no population interpretation.

## How well does the timing match?

[Code](inventory.jsonl#L3) · [Numerical fits and predicted time series](inventory.jsonl#L2). Extend the earlier peak cut by fitting a multiplier for the whole predicted magnification curve and, separately, for the along-scan photocentre displacement. One gives the full predicted change and zero gives none. A positive gap equals one minus the fitted multiplier, divided by its estimated error. Use the larger of residual-based and leave-one-visit-out errors, fitting nuisance terms again after each omission. The 9,999 visit sign draws in the file give exploratory diagnostics only.

For G, retain the previous 79 measurements in 45 visits with at least five observations per crossing and outside 0.12 day of phases 0, 0.5 and 0.648. Seven missing parallax factors use the same Earth approximation. Model peaks above the median are 0.17–2.80 parts per thousand. Fit separate telescope baselines. Add 1.5 parts per thousand in quadrature to the reported uncertainty except in the unweighted check. To allow for [scan-dependent flux errors](https://gea.esac.esa.int/archive/documentation/GDR3/Gaia_archive/chap_datamodel/sec_dm_performance_verification/ssec_dm_vari_spurious_signals.html), test both an angular variation and a free coefficient on squared separation along the scan. These are sensitivity tests, with no external calibration of the coefficient.

| Baseline choice | Crossings | Gaps over three estimated errors |
|---|---:|---:|
| Telescope offsets | 79 | 8 |
| Equal weights | 79 | 9 |
| Add linear drift | 79 | 3 |
| Time and across-scan rate through second order, detector row | 79 | 2 |
| Twice the scan angle, sine and cosine | 77 | 9 |
| Linear drift and free loss along scan | 77 | 2 |

Only **14640 and 14648** exceed three in all six versions, with minimum gaps of 3.46 and 3.24. Repeat the position regression for accepted and stricter data with 0.055 and 0.10 mas added in quadrature, retaining the previous astrometric, colour and scan terms. For all four versions the baseline has 94 crossings in 48 visits. Only **14666** exceeds three in all four, with minimum gap 3.14. The nominal change in weighted position residuals agrees with the prior code.

Gaia light and positions reuse the selection data. [ZTF colours and brightness](../tic357497707-blend-color-20261226/RESULTS.md) supply a separate check that does not reliably reject any of the paths. The three diagnostics above cannot be combined into a discovery probability.

I checked the local coverage, diary, recent runs and aliases TIC 357497707, Gaia 1317934702171679616 and 2MASS J16260231+2933321. No target downloads. Module records · [recover](inventory.jsonl#L5) → [chronology](inventory.jsonl#L3). These steps used NumPy, SciPy and Astropy. A second offline run reproduced the saved files.
