# TIC 357497707 — Could two sets of lines hide in the June spectrum?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **Yes.** The medium-resolution spectrum disfavors two similarly sharp sets of lines separated by 30–64 km/s if the second contributes about 24% of the absorption. The eclipsing pair behind the star could have almost the same line-of-sight velocity as the foreground star in June. A separate fit to both calibrated LAMOST nights and Gaia also admits 13 and 20 Jupiter masses on the bright star.

[Line profiles and injections](inventory.jsonl#L58) · [Velocity profiles](inventory.jsonl#L56) · [Revised stellar mixture](inventory.jsonl#L61) · [Host and companion ages](../tic357497707-host-age-20261226/RESULTS.md)

## A spectrum missing from the earlier test

Checked the project coverage guide, run inventories, target tables and local history for TIC 357497707, Gaia 1317934702171679616, 2MASS J16260231+2933321 and the two LAMOST observation identifiers. The [plate analysis](../tic357497707-plate-rv-20261226/RESULTS.md) used catalogue velocities. The [new lithium study](../tic357497707-youth-20261226/RESULTS.md) obtained the archived spectra. I used the same June spectrum, LAMOST DR12 v2.0 observation 826208222, spectrograph 8. Its red and blue arms and three exposures are one visit. See the [LAMOST product description](https://www.lamost.org/dr12/v2.0/doc/mr-data-production-description).

[Selection and retrieval](inventory.jsonl#L60) take the earlier 73 accepted comparison stars on this plate, keep BP−RP within 0.14 mag of 0.924 and LAMOST minus Gaia within 2.5 km/s of −0.76 km/s. This leaves [27 archived comparison spectra](inventory.jsonl#L63). Verify observation number, plate, spectrograph, heliocentric flag and SHA-256. These controls have a range of spectral types, metallicities and signal levels. Their multiplicity is unknown.

## Injection test with the actual spectra

[Code](inventory.jsonl#L59). Use the coadded blue and red spectra over nominal 4955–5345 and 6300–6780 Å in the stellar frame. Exclude bad pixels, edges, Hα and two red sky-line regions. Bring each spectrum to its catalogue velocity, resample at 6 km/s in log wavelength and divide by a 175 km/s Gaussian smoothing. Form a median template from comparison stars, excluding the one under test and always excluding the target. Fit a separate absorption strength and baseline in up to eight intervals per arm, with relative weights from the reported arm signal-to-noise ratios. Profile a common velocity from −30 through +30 km/s in 1 km/s steps.

Compare a single spectrum with two shifted copies of that template at fixed separations from −64 to +64 km/s by 2 km/s. Costs are changes in squared residuals divided by the fitted single-template power. Positive favours one spectrum. Repeat with the displaced absorption signal added to each comparison at its fitted strength, keeping observed noise. This tests displacement of similar line systems. It does not model all of the temperature, line strength, instrumental profile and rotation differences. The injected signal uses the fitted template, making this an optimistic test.

* For a 24% share, all 27 controls preferred the correct alternative both before and after injection at every sampled absolute separation of 30–64 km/s using both arms. The target favoured a single spectrum throughout that range. At 12% effective share the minimum correct counts there fell to 22 before injection and 23 after.
* At −20 km/s and 24%, only 22 of 27 preferred the single spectrum before injection and 23 preferred the mixture after. At −10 km/s the corresponding counts are 11 and 21. The target has a shallow minimum near −14 km/s, with opposite signs in the two arms. There is no persuasive detection of two sets of lines.
* The [original blend](../tic357497707-blend-20261212/RESULTS.md) predicts an orbital velocity of −21.45 km/s for the eclipsed background star on 15 June 2020. A systemic velocity 10 km/s above the foreground gives −11.45 km/s separation. The [previous Gaia line analysis](../tic357497707-blend-20261212/inventory.jsonl#L17) gives a conditional lower tail of 0.258 there for 11 km/s width. Neither spectrum rules it out. At +20 km/s systemic offset the separation is just −1.45 km/s.
* The [revised XP fit](../tic357497707-six-xp-20261226/RESULTS.md) has orbital amplitude 26.95 km/s. [Replaying](inventory.jsonl#L62) the 62 Gaia crossings with that temperature and light share gives a lower tail of 0.289 at +10 km/s. The June separation would be −10.56 km/s. At +20 km/s it would be −0.56 km/s. These are allowed choices of systemic offset, with no measured velocity of a separate background star. A small blend bias in the measured foreground velocity also remains possible.

## Independent velocity information within the two nights

[Code](inventory.jsonl#L57). For the single-host case retain each LAMOST velocity in the common frame, +37.89 ± 4.70 and +37.76 ± 1.45 km/s after the plate corrections. At each of the [99 tested orbits](../tic357497707-bd-velocity-20261226/RESULTS.md), shift each Gaia spectrum by the predicted orbital motion and fit the same systemic velocity to both ground nights. Profile line depth and width. Subtract the Gaia template gain from the sum of squared LAMOST residuals in error units, and compare the minimum to that of a stationary star. The original Gaia-only scores and LAMOST contrasts are reproduced. Do not include the Gaia catalogue RV or ground contrast as extra data.

| Mass in Jupiters | Circular extra cost | e = 0.40, ω = 350° | e = 0.60, ω = 340° |
|---:|---:|---:|---:|
| 1 | −0.02 | −0.06 | −0.11 |
| 13 | +0.97 | −0.18 | −0.93 |
| 20 | +2.68 | +0.11 | −1.40 |
| 40 | +11.48 | +3.28 | −0.71 |
| 60 | +25.29 | +9.03 | +1.37 |

For 20 Jupiter masses at e = 0.40 the model predicts +41.36 and +37.23 km/s. Its relative cost spans −0.54 to +0.77 over alternative colour, magnitude and fibre calibrations, 2 km/s independent or shared additional errors, and a ±2 km/s common template offset. The 1 km/s grid, template mismatch, residual correlations, uncertain zero point and selected orbits preclude interpreting the table as calibrated confidence levels. The results can constrain some high masses on circular orbits. A larger radius from youth or inflation changes neither the central conclusion nor the lack of a measured mass.

The [profile analysis](inventory.jsonl#L59) used NumPy, SciPy and Astropy. The [orbits](inventory.jsonl#L57) → [revised](inventory.jsonl#L62) sequence used the [orbital environment](../tic357497707-bd-velocity-20261226/RESULTS.md). Offline replay used the saved inputs.
