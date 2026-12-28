# TIC 357497707 — Host age and the size of a possible brown dwarf

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

26 December 2026 · **The archives favour an older star but cannot exclude a brown dwarf.** At four billion years the best single-star fit needs a 13-Jupiter-mass companion about 6.5% larger than a solar-composition cooling model, or a 20-Jupiter-mass companion about 12.4% larger. The velocities allow both. A younger, smaller stellar host reduces the size required. These percentages describe the sizes needed to reproduce the data. No radius excess has been measured directly.

[Chart](inventory.jsonl#L2) · [Age fits](inventory.jsonl#L6) · [Transit and velocity comparisons](inventory.jsonl#L8) · [Lithium and activity](../tic357497707-youth-20261226/RESULTS.md) · [Rotation search](../tic357497707-rotation-20261226/RESULTS.md)

## Why the age changes the result

The [earlier radius study](../tic357497707-bd-phot-20261226/RESULTS.md) held the nominal host at 0.9358 solar radii. That is a useful reference for the [lithium test](../tic357497707-youth-20261226/RESULTS.md). Here the host radius changes with age and the observed spectrum. The predicted companion size follows both the stellar radius and the transit geometry. These estimates all assume the brightest star is eclipsed.

[Host code](inventory.jsonl#L7) uses the [calibrated Gaia spectrum and 2MASS fluxes](../tic357497707-six-xp-20261226/RESULTS.md) with the full optical covariance and spbin 0.2.0 stellar spectra and PARSEC tracks. The 61 optical samples are highly correlated. At each of 11 ages from 0.5 to 10 Gyr, fit stellar mass, metallicity, reddening and parallax from three starting points. Include the model uncertainty and its log determinant, a 2% optical uncertainty floor and the tentative parallax bias correction. The nominal fit allows E(B−V) from zero to 0.05. Add the archived [LAMOST LASP](../gaia-ep-reserve-external-20261212/RESULTS.md) temperature 5556 K, log g 4.569 and [Fe/H] +0.093 with illustrative extra uncertainties of 100 K, 0.12 and 0.10 dex. This allows for model uncertainty and correlated line diagnostics.

The reference age minimum lands at the upper grid boundary. Eight and ten Gyr differ by just 0.07 fit units. The age grid measures fit quality at selected ages. It gives no precise stellar age or age posterior. Alternative fits use raw DR4 parallax, DR3 spectrum and parallax, no LASP, or a 3% floor with 2% correlated uncertainty over 55 nm and 0.03 mas additional parallax uncertainty. A further [dust check](inventory.jsonl#L5) caps E(B−V) at the [archived total column](../tic357497707-blend-20261212/inventory.jsonl#L15) of 0.0274. The one-Gyr fit costs 5.52 more units than the best age in the reference calculation, 3.08 with looser errors and 7.43 with the dust ceiling. The 1 Gyr reference fit asks for E(B−V) ≈ 0.041, above the map estimate. The stellar grid stops at 0.5 Gyr. No extrapolation to younger ages was attempted.

## Refit the eclipses, then test the velocities

[Orbit code](inventory.jsonl#L9) uses the same 26 TESS events and the six-sector PSF and core extraction. For 13 and 20 Jupiter masses, repeat the circular and the e = 0.40, ω = 350° tests, allowing a free radius and then imposing radii from the [Sonora Bobcat archive](https://zenodo.org/records/5063476) at the same age with 0, 5, 10 and 15% increases. The archive models isolated cloudless objects. These radius adjustments simply test what the data can accommodate. Stellar irradiation, tides, composition and formation history could change the size. No particular heating efficiency is assumed.

| Age (Gyr) | Extra stellar fit cost | Host radius in solar units | Required change, 13 Jupiter masses | Required change, 20 Jupiter masses |
|---:|---:|---:|---:|---:|
| 0.50 | 6.29 | 0.900 | −4.2% | +1.9% |
| 1.00 | 5.52 | 0.901 | −0.2% | +5.7% |
| 1.50 | 4.80 | 0.902 | +1.9% | +7.6% |
| 4.00 | 2.14 | 0.907 | +6.5% | +12.4% |
| 8.00 | 0.07 | 0.916 | +10.3% | +16.3% |
| 10.00 | 0.00 | 0.920 | +11.8% | +17.7% |

The table shows the free-radius eccentric fit relative to the solar-composition model. Negative values mean the cooling calculation gives a slightly larger object than the best fit. The 4 Gyr circular equivalents are +6.8 and +12.7%. Using the uncorrected DR4 parallax at 4 Gyr changes the eccentric results to +10.5 and +16.6%. At 1 Gyr a 13-Jupiter-mass uninflated model is within 0.01 transit cost units of the free-radius fit. That possibility is less attractive given the spectrum and weak lithium, yet it illustrates the consequence of allowing the star to be smaller.

* At 8 Gyr, increasing the 13-Jupiter-mass radius by 10% gives a transit cost only 0.01 above the free-radius fit. At 6 Gyr, increasing the 20-Jupiter-mass radius by 15% costs just 0.03 extra. These examples test the observed light curve directly.
* At 4 Gyr the 20-Jupiter-mass eccentric fit predicts +41.45 and +37.16 km/s on the two calibrated LAMOST nights. [Profiling the same systemic velocity](../tic357497707-double-lines-20261226/RESULTS.md) through those two visits and the 62 Gaia crossings gives a cost only 0.18 above stationary. The 13-Jupiter-mass example differs by −0.18. Neither provides a mass measurement.
* Lithium in the 1 Gyr host model has an illustrative [EAGLES](https://arxiv.org/abs/2304.12197) mean of 53 mÅ and intrinsic dispersion of 23 mÅ. The [measured feature](../tic357497707-youth-20261226/RESULTS.md) includes iron and is sensitive to broadening. Do not equate the 58 mÅ sensitivity check with a formal exclusion limit. EAGLES values stored beyond the cluster training range are extrapolations and do not enter any fits.

All comparisons assume a dark companion in TESS, smooth limb darkening and no extra contaminating star. Alternate host fits are sensitivity checks. The old and new radius estimates reuse the same observations. Their differences expose model dependence. Stellar, transit and velocity costs have different error models and were kept separate.

## Analysis record

Checked the project coverage guide, diary, inventories and recent work on TIC 357497707, Gaia 1317934702171679616 and 2MASS J16260231+2933321. No further retrieval for this analysis. Analysis stages · [host](inventory.jsonl#L7) → [column](inventory.jsonl#L5) → [tracks](inventory.jsonl#L9) → [chart](inventory.jsonl#L3). The [stellar analysis](../tic357497707-six-xp-20261226/RESULTS.md) supplied the software environment for the first two stages and the chart, and [orbital modelling](../tic357497707-bd-velocity-20261226/RESULTS.md) supplied it for the evolutionary tracks. The two covariance normalizations agree to better than 10⁻⁹. Files include the input digests and alternate radius grids.
