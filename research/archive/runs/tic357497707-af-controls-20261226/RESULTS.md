# TIC 357497707 — How many of the 35 paths can still hide?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **All 35 simulated paths predict more image broadening than Gaia shows.** With full response, 32 cross the image threshold even after allowing for year-long variations. The other three predict brightening missing from the field-corrected light curve. A more cautious test leaves six paths below both thresholds. A separate set with no relative proper motion still contains good matches. A close eclipsing pair and a brown dwarf both remain possible. No planet confirmation.

[Chart for all 35](inventory.jsonl#L108) · [Per-path measurements](inventory.jsonl#L107) · [Original 35](../tic357497707-paths-20261226/RESULTS.md) · [ZTF check](../tic357497707-blend-color-20261226/RESULTS.md) · [Mass and radius](../tic357497707-bd-phot-20261226/RESULTS.md) · [Velocity tests](../tic357497707-bd-velocity-20261226/RESULTS.md)

## Reading the result

The [earlier grid](../tic357497707-motion-20261226/RESULTS.md) assumes a binary supplying 25.50% of Gaia G light behind a foreground star. Its 35 surviving offsets share just three relative motions. Each predicts a time series of image widths and gravitational brightening. Fit one multiplier per prediction, with zero meaning no effect and one the full prediction. The gap is the prediction minus the fitted multiplier, in units of estimated error. Use a gap above three in either test to flag a path for scrutiny. The same Gaia crossings and prior selection enter these checks. This threshold has no calibrated confidence level.

| Expected image response | Above threshold on width alone | Below or at both thresholds with field correction | Below or at both with same-row correction |
|---|---:|---:|---:|
| 100% | 32 | 0 | 2 |
| 90% | 28 | 2 | 6 |
| 80% | 26 | 4 | 8 |

At 90% response the two with the full field are **14674 and 14687**. Restricting the brightness comparison to the same detector row adds **14640, 14648, 14653 and 14661**. The different corrections trade sample size against proximity on the detector. The percentages describe sensitivity to lost signal. They have no probability interpretation.

| Weakest full-response width tests | Width gap | Brightness gap, field | Brightness gap, same row |
|---|---:|---:|---:|
| 14640 | 2.75 | 5.27 | 2.50 |
| 14653 | 2.79 | 4.62 | 2.82 |
| 14666 | 2.90 | 4.21 | 3.15 |

A separate [co-moving test](inventory.jsonl#L50) replays 512 initial positions with zero relative proper motion and the same differential parallax. Of the 268 passing the original screens, 63 stay within two estimated errors for image width, G light and along-scan position using the basic fits. After adding all six [brightness sensitivity tests](inventory.jsonl#L102), 46 remain within two and 104 within three. Example 373 starts 12.53 mas west and 6.81 mas south of the foreground star, 14.26 mas in total. Its largest discrepancy is 1.39. The earlier illustrative sample 393 now misses the basic G prediction by 3.15. These are selected examples of what the test can and cannot distinguish. A count of simulated paths cannot give a false-positive rate.

## Comparing the detector images

Checked the local coverage guide, diary, target index, inventories and recent work on TIC 357497707, Gaia 1317934702171679616 and 2MASS J16260231+2933321. Reused the target windows and the [December field query](../tic357497707-alignment-20261212/inventory.jsonl#L3). [Selection](inventory.jsonl#L116) finds 99 neighbours within 0.30 mag in BP−RP and 0.85 mag in G with RUWE between 0.8 and 1.10. Rank by summed squared offsets in separation, colour and G scaled by 14 arcmin, 0.20 and 0.70 mag. Retrieved Gaia DR4 epoch images and epoch photometry for 24 comparison stars only. The first 12-star flux request timed out. All individual requests succeeded. Source identities and hashes are checked in the saved analysis.

[Profiles](inventory.jsonl#L111) and [width fits](inventory.jsonl#L106) compare the same telescope, CCD and row within 35 seconds. Retain the original 714 target windows, using ungated 18-sample AF2–9 profiles. Subtract a line fitted to the ends, then measure a Gaussian-weighted second moment about an iterated centroid. Exclude controls with fewer than three visits, absolute median width difference or robust scatter at least 0.04 samples squared, and individual differences at least 0.055 in absolute value. Gaia 1317917900259484928 is exceptionally broad. This leaves 23 comparisons and 2,659 matches to 713 target windows, 94 crossings and 48 visits.

Model the foreground star and both lensed images on each fitted profile. Include the effect of shifting the centroid on the subpixel correction. Fit control offsets, three subpixel harmonics per telescope, telescope and CCD offsets, across-scan rate and a time trend. Give each crossing equal initial weight and iteratively downweight large residuals. The [nominal multipliers](inventory.jsonl#L105) span −0.328 to +0.005. Negative estimates represent noise or residual systematics. Take the larger error from omitting a visit or a comparison star at a time. Gaps then span 3.42–8.70. Changing the weighting width or nuisance terms and using only matches within 10 seconds each keep all 35 over three. Removing the nearest comparison leaves 34. Splitting the time series in half reduces sensitivity.

For the headline counts take the largest error including deletions of six-month and twelve-month blocks, anchored at 2014.5 with at least 15 matches per omitted block. This gives 12 half-years and six years. With few blocks the error estimates are approximate. [Signal injections](inventory.jsonl#L114) rerun selection, weights and fitting after adding each prediction. Shifting reflected-edge observed profiles in Fourier space recovers 89.7–94.7% of the added multiplier. Using the fitted profile recovers 91.1–95.1%. In [control-star trials](inventory.jsonl#L109), each of 23 stars takes the target role with the science source excluded. Seven paths per star give 81.9–102.3% recovery. One of the 161 injections misses its true value by over three estimated errors in the basic test. The trials share stars and times.

## Correcting the light curves

[Flux comparisons](inventory.jsonl#L100) use a median of time-matched comparison stars from the same telescope within 35 seconds. Require at least five observations per crossing, 15 matches per comparison and robust scatter below five parts per thousand. The broad reference also fails these cuts. Across the field at least four comparisons are required, with a median of 17 for 79 crossings. Same-row correction needs at least two, with a median of four for 75 crossings. The field correction reduces target scatter from 1.86 to 1.32 parts per thousand.

[Brightness checks](inventory.jsonl#L103) fit telescope offsets and linear drift with and without a free term proportional to squared separation along the scan. Use the larger of residual, visit and half-year and year deletion errors. The comparison table includes the scan term for both corrections, leaving 77 and 74 crossings with known angles. Comparison-star deletions for the simpler fits are in the flux file. The [uncorrected chronology](../tic357497707-paths-20261226/RESULTS.md) and [ground-based measurements](../tic357497707-blend-color-20261226/RESULTS.md) are sensitivity checks. Avoid adding their scores.

## A specific imaging test for the six paths

All six have the same relative motion. On **1 June 2027** they put the brighter lensed image of the background pair **45.6–51.4 mas** from the foreground star at **111.3–114.0°** east of north, about **1.16 mag fainter in Gaia G** outside eclipse. A high-resolution observation with demonstrated sensitivity there could check all six in one visit. The 46 close co-moving examples above predict only **12.5–16.9 mas** on the same date. An instrument insensitive at those separations could miss them. The 29 other paths span 38.3–87.1 mas that day.

[Monthly predictions](inventory.jsonl#L117) · [Code](inventory.jsonl#L118). Use the exact reference paths, Earth's barycentric position from Astropy, the differential parallax and the positive-parity image from the same point-lens model. The first of each month runs from January 2027 through January 2028 at 00:00 TDB. The co-moving index refers to its own 512-point grid. This is a geometric forecast. It omits internal binary motion, throughput in other bands, orbital uncertainty, visibility and instrumental contrast. No companion was resolved. The `sky` module followed `summary` to produce the table.

## Limits and next measurement

The stellar profiles, colour differences, internal motion of a binary and light fraction could change the response. Additional control stars improve calibration of existing exposures. They do not give a new observation of this target. The velocity fits still admit 20 and 40 Jupiter masses with free radii on eccentric orbits. Older, compact cooling models struggle with the depth. The most useful next data would be precise spectra with one instrument near orbital phases 0.06, 0.38, 0.62 and 0.94 after mid-transit, checking for a second moving set of lines. No observations requested or scheduled.

The two [path modules](../tic357497707-paths-20261226/RESULTS.md) preceded the following stages, which used Python with NumPy, SciPy, Astropy and Matplotlib. Module records in order · [paired](inventory.jsonl#L106) → [recovery](inventory.jsonl#L115) → [placebos](inventory.jsonl#L110) → [comoving](inventory.jsonl#L51) → [flux](inventory.jsonl#L101) → [flux_checks](inventory.jsonl#L103) → [summary](inventory.jsonl#L119). All reproduced the saved numerical outputs and chart offline. The two query scripts document the archive requests. The CSV gives the original index, offsets, relative motions, width response and errors, injection recovery and brightness and position gaps. The two minimum gaps use the least discrepant signed value across the original variants.
