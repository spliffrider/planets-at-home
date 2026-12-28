# TIC 357497707 — A stronger test of the last six moving blends

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **All six fail the enlarged image-width screen.** Each predicts extra broadening that Gaia does not show. The result survives using just the new comparison stars or changing the stellar mixture. This is strong evidence against those six specified paths. The test cannot give a categorical exclusion of all eclipsing binaries. Nineteen very close, co-moving examples remain within two estimated errors. The [age and mass analysis](../tic357497707-host-age-20261226/RESULTS.md) also leaves room for a brown dwarf.

[Six-path chart](inventory.jsonl#L208) · [Per-path table](inventory.jsonl#L207) · [Detailed fits](inventory.jsonl#L200) · [Host age chart](../tic357497707-host-age-20261226/inventory.jsonl#L2) · [Comparison of the three stars’ light](../tic357497707-six-xp-20261226/RESULTS.md)

## Which predictions fail?

A gap of three estimated errors is the original screening threshold. The table shows how far each prediction exceeds the observed change. It retains the earlier allowance of 10% loss in the width measurement and the same detector-row brightness correction. Each row represents a simulated trajectory. The last column changes the foreground mass from 0.880 to 0.813 solar masses and keeps the same sky trajectory.

| Grid index | Width gap | G brightness gap | Combined check | Combined with revised stars |
|---|---:|---:|---:|---:|
| 14640 | 4.00 | 5.16 | 6.41 | 6.14 |
| 14648 | 4.27 | 6.03 | 7.29 | 7.06 |
| 14653 | 4.18 | 4.63 | 5.99 | 5.68 |
| 14661 | 4.52 | 3.17 | 5.54 | 5.07 |
| 14674 | 4.75 | 2.81 | 4.95 | 4.51 |
| 14687 | 4.83 | 2.98 | 5.06 | 4.62 |

The new sample yields 6,329 matched comparisons to all 714 target windows over 94 crossings and 48 visits. Seventy stars contribute to the width test. Using only the added comparisons, the six width gaps are 4.25–5.09. With all comparisons, the minimum width gap stays above three for alternative image tapers of 1.25 or 2.2 samples, or when allowing 30% signal loss at the nominal 1.5-sample taper. The latter is a stress test. Partial recovery and systematic errors remain possible.

## Where the test loses power

* [Splits](inventory.jsonl#L209) show smaller discrepancies on subsets. Early and late data separately reach minimum gaps of 2.42 and 2.25. Odd and even detector strips reach 4.27 and 2.02. Both telescope estimates fall below the predicted change. Restricting comparison times to 10 seconds leaves gaps of 3.78–4.81.
* [The first astrometric CCD](inventory.jsonl#L100) contains 12-pixel windows, excluded from the prior analysis. Its 92 matched target windows favour positive width changes but are imprecise. At a 1.25-sample taper the amplitudes are 0.79–1.18 with errors of 0.92–1.25, consistent with both zero and the model. Injections recover 88–91% there. Wider 2.2-sample weighting gives unreliable recovery in these short windows. This independent set of pixels shares visits with the main data.
* [Injection checks](inventory.jsonl#L204) use each eligible comparison as a substitute target, holding out the science target and adding each simulated path to the comparison. Shift the actual width profiles in Fourier space, repeat cuts and nuisance fitting, and add the predicted G template under fixed linear calibration. The target's own pixel injections recover 93.7–94.9% of the width multiplier. Across 71 substitute targets the median combined amplitude was −0.06 to −0.03 before injection and 0.96–1.00 afterwards. Depending on the path, 0 to 7 of 71 unscaled planted amplitudes were as low as the observed value, mostly on noisier stars. When divided by the estimated deletion errors, none of the 426 trials showed a shortfall exceeding three errors. The last comparison uses time deletions on the unplanted data for each substitute and for the target. It does not include comparison-star deletion. The trials share references, observing times and closely related templates. Treating them as 426 independent trials would overstate the evidence.

## What survives

[Geometry replay](inventory.jsonl#L198) keeps the measured scan angles, parallax factors, three eclipse positions, starting offsets and velocities. With the new stellar mix, the Einstein angle and both lensed images are recalculated. All six still pass the original peak and position cuts. They still fail on image width with gaps of 3.97–4.81. This test holds sky geometry fixed and does not exhaust possible offsets, motions or stars.

The [separate zero-relative-motion sample](../tic357497707-af-controls-20261226/inventory.jsonl#L50) retains differential annual parallax. Of the 46 previously close matches, 19 remain inside two estimated errors and 45 inside three on width, light and the combined check. One example, sample 411, places the pair 10.61 mas east and 10.48 mas north at J2017.5. Its largest discrepancy is 1.47. The 19 closer matches predict 13.0–15.9 mas separation [on 1 June 2027](../tic357497707-af-controls-20261226/inventory.jsonl#L117). A check sensitive only to the 46–51 mas predicted by the original six would miss this region. None of these counts measure the frequency of such pairs.

## What changed in the data

Checked the project coverage guide, run inventories, target lists, alias matches, local archive and recent work for TIC 357497707, Gaia 1317934702171679616 and 2MASS J16260231+2933321. The [previous 35-path study](../tic357497707-af-controls-20261226/RESULTS.md) found six cases that stayed below its thresholds at 90% image response using same-row brightness calibration. [Exact reconstruction](../tic357497707-paths-20261226/RESULTS.md) supplied the fixed paths. All six share one relative proper motion (+4.794 east, −0.763 north mas/year) and the same original projected binary. They differ in starting separation. Gaia has never resolved those particular stars here.

The original 24 comparison stars gave only four same-row brightness references at a typical crossing. [Selection](inventory.jsonl#L206) uses the same archived 100–1,800 arcsec field, excluding those 24. From 109 additional stars with 0.8 < RUWE < 1.10, G within one magnitude and BP−RP within 0.55 magnitude of the target, take the best 48 ranked by the sum of squared separation, colour and magnitude offsets scaled by 20 arcmin, 0.50 and 1.1 mag. [Receipts and retrieval](inventory.jsonl#L98) cover DR4 epoch photometry and images for these 48. All comparison stars share the existing target crossings. Adding stars improves calibration without adding independent target epochs.

[Light analysis](inventory.jsonl#L203) reproduced the earlier brightness results before using the enlarged field. Match each target crossing within 35 seconds on the same telescope and detector row. The original 23 usable stars and the additional 48 give a median of nine same-row comparisons. Use median-corrected flux outside eclipses, discarding comparisons with fewer than 15 matches, robust scatter of at least five parts per thousand or an exceptionally broad image. Require at least two same-row references, or four references for the wider-field sensitivity test. Fit telescope baselines, linear drift and an unknown brightness bias proportional to squared separation along the scan. Use the same 77 crossings with known angles. The [full light results](inventory.jsonl#L202) also include fits without the separation term. Same-row correction using only the 48 new stars gives brightness gaps of 3.42–6.43 estimated errors, compared with 2.81–6.03 in the enlarged sample. These differences matter for the two weakest cases.

## How to read the errors

[Joint code](inventory.jsonl#L201) fits two separate multipliers. Broadening uses the original tapered second moments in 18-pixel windows on astrometric CCDs 2–9, measured relative to comparison stars on the same detector, row and telescope. The model puts the foreground and two gravitationally lensed images on each empirical profile. The brightness multiplier measures magnification over time. Zero means no measured effect. One means the full physical prediction. For the main screen the expected image multiplier is 0.90 to allow for partial recovery in the [earlier injections](../tic357497707-af-controls-20261226/inventory.jsonl#L114).

The two observables share exposures. For the combined check average the width multiplier divided by 0.90 and the brightness multiplier, then measure its discrepancy from one. Refit with the same visits, half-year blocks, year blocks or comparison stars removed from both series in turn. Use the largest deletion error, retaining the formal floor for the light-only fit. This preserves covariance between the two measurements. Fitted robust width weights, the window selection and the subpixel correction in the signal template remain fixed in these deletions. The combined check is an exploratory summary, with no calibrated false-alarm probability. The sample was selected using the same Gaia archive. Do not square, sum or multiply the individual gaps to claim significance.

## Other archival tests

* [The colour measurements](../tic357497707-six-colour-20261226/RESULTS.md) do not reliably distinguish the two explanations. The expected difference during eclipse is smaller than the scatter in matched crossings. Some outlier choices give misleading apparent discrepancies.
* [The mean spectrum](../tic357497707-six-xp-20261226/RESULTS.md) fits a single star better than the original mix of three. A nearby model with a 0.81335 solar-mass foreground star and slightly different background pair fits the spectrum much better and preserves the 26 TESS dips. Its best foreground age and dust reach grid boundaries. This prompted the new geometry test above.
* [LAMOST line shapes](../tic357497707-double-lines-20261226/RESULTS.md) disfavor similar, sharp absorption lines widely separated in velocity. At a relative systemic velocity of +10 km/s the June lines would still overlap in both the original and revised models. There is no secure detection of a second spectrum.
* [Lithium and Hα](../tic357497707-youth-20261226/RESULTS.md), [rotation](../tic357497707-rotation-20261226/RESULTS.md) and [host age and radius](../tic357497707-host-age-20261226/RESULTS.md) address the other question. If the bright star hosts the eclipse, a young companion is disfavoured under some stellar fits. A larger brown dwarf remains consistent with the photometry and velocity measurements. The archival data provide no direct mass or validated planet probability.

## Analysis record

The offline replay reused existing observations and relied on NumPy, SciPy, Astropy and Matplotlib. Module records in order · [light](inventory.jsonl#L203) → [joint](inventory.jsonl#L201) → [geometry](inventory.jsonl#L199) → [splits](inventory.jsonl#L210) → [first_ccd](inventory.jsonl#L101) → [placebos](inventory.jsonl#L205) → [chart](inventory.jsonl#L99). The linked studies give the stellar, colour, rotation, spectral and velocity inputs and checks. No new observations, scheduling or outreach.
