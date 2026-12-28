# HD 153950: can one observing season predict the next?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

Gaia DR4 5965406010180880640 = Rapeto = HIP 83547 = TIC 124165580. No acquisition, outreach or priority claim. Retrospective test, not a new season of observations.

Shared data: [host discovery search](../gaia-harps-additional-20261211/RESULTS.md), [HARPS and ESPRESSO](../hd153950-joint-20261212/RESULTS.md), [110 spectrum IDs and line measurements](../hd153950-lines-20261212/RESULTS.md). The earlier 21-night holdout overlapped its training seasons. The previous activity scan included short daily aliases but not their predictions across a seasonal gap. This time, keep all 20 nights in 2025 out of model training, including both instruments. Use 89 earlier nights. Test a stable circular signal against fading activity near the discovery period, no extra signal, and daily aliases. Average over the possible cycle counts using training data alone. Check if the direct line measurements tell a different story. A successful replay cannot make this selected period or these data blind again.

## Seasonal predictions

Code (`check_153950_winter.py`) · [all scores, times, groups and test residuals](inventory.jsonl#L4). Use the original **training-only** HARPS discovery frequency 0.2631343854 cycles/day as centre; equal weight on 401 frequencies ±0.0015 cycles/day. This choice is conditional on the earlier discovery search. No period or amplitude chosen from 2025. Fit the giant on earlier velocities only, then linearize its five shape and velocity parameters there. Remove the training setup constants and propagate the giant uncertainty. In the later season remove only one constant per setup: a lone HARPS-alone point supplies zero contrast. The remaining information is 17 contrasts, not 20 independently calibrated velocities. The gap is 143.27 days.

Use identical Gaussian priors (3 m/s standard deviation per sine/cosine coefficient) for a steady signal and for a process whose covariance at lag t decays by exp[−½(t/τ)²]. Add a 2.5 m/s noise term to pipeline errors in quadrature. Compute the joint normal density of linear contrasts on training and held data, divide by the training density, integrating over the **same frequency** in both. Include predictive uncertainty. Higher held log score is better; no conversion to planet odds. RMS uses the predicted mean after setup centering, averaged over 20 rows including the zero row, not per degree of freedom.

| Prediction for 2025 | RMS (m/s) | Log score vs giant alone |
|---|---:|---:|
| Known giant alone | 2.32 | 0 |
| Stable near 3.8 days | 1.79 | +3.50 |
| 30-day memory | 2.31 | −0.62 |
| 90 days | 2.29 | +0.57 |
| 180 days | 1.94 | +1.71 |
| 365 days | 1.61 | +2.53 |
| 730 days | 1.61 | +3.12 |
| 1,800 days | 1.76 | +3.35 |
| Best of four daily alias windows by held score (0.792 days) | 2.05 | +1.89 |

Among 11 ESPRESSO nights RMS drops 2.42→1.63; among 8 combined-mode HARPS nights 2.32→2.08. The 365-day model has **lower RMS** than stable, but more predictive uncertainty and a slightly worse log score. The extra stable signal does better than no signal through a slope check and DACE and SERVAL substitutions; doubling frequency resolution changes the score by <0.01. The difference between stable and 365-day memory shrinks to 0.38 at 1.5 m/s prior scale. When withholding the entire newer era (47 nights), the 180-day score (+2.93) is marginally **higher** than stable (+2.78); giant extrapolation across 3,359 days is particularly uncertain and its linearization questionable. No selection adjustment.

Direct line reductions give 2.50→2.03 m/s and +3.09 with 16 contrasts (additional pipeline-version offsets; earlier line weighting), but their leading training peak is 3.80794 rather than 3.80088 days. A 0.792-day alias gives +3.04 held, though with a notably inferior training score. Spectral templates and masks used all dates. This is a shared-photon sensitivity test, not independent support.

## Matching individual lines

Code (`check_153950_fingerprint.py`) · [matches and tests](inventory.jsonl#L3). Earlier work used prescribed line-depth functions. New question: after subtracting the common shift, do *arbitrary* line-dependent velocities at the adopted phase recur across instruments? Match 1,451 mutual nearest neighbours in air wavelength within 0.8 km/s in all three series. Divide each velocity by its numerical translation response, then centre each exposure over lines using a common geometric-mean information weight. A uniform translation cancels by construction. Fit fixed sine and cosine after removing setup, known giant and Earth velocity terms. Learn the differential sine pattern on the old HARPS exposures; take its weighted unit-RMS projection on later coefficients. The phase and giant are the previously selected ones, not inferred blindly from the early data alone.

ESPRESSO −0.026 and later HARPS +0.037 m/s, equal average +0.006. With 12-day-gap blocks across **both** instruments, 8,060/16,384 sign flips met or exceeded that average. Including both quadratures and omitting Earth velocity as sensitivities leaves no persuasive shared pattern. These residual sign tests assume symmetry, not a universal activity distribution.

In 4,096 common-block sign realizations of the existing measured coefficient noise, add a repeated line-by-line pattern at the velocity phase to **both** training and test. At a 95th-percentile no-injection threshold, recover a 3 m/s weighted RMS differential shift in 1,930 random-pattern trials (1,864 for depth), and a 5 m/s shift in 4,063 (4,054 for depth). Not pixel injections. **Weak line dependence can easily hide**; a stellar shift affecting most lines together is invisible to this test.

## Could a heavier body masquerade as a small planet?

Gaia check (`check_153950_dark.py`) · [results and transit IDs](inventory.jsonl#L2) · [same epoch data as earlier](../hd153950-joint-20261212/inventory.jsonl#L44). The earlier free-ellipse test did not require a self-consistent companion mass. Check the pinned Golden Sample SHA-256, convert barycentric TCB times to TDB, take the best five all-night RV cycle solutions, assume a circular **dark** companion, and fix each solution's phase and velocity amplitude. For each mass infer sin i from the primary's orbital radius and the spectroscopic projected radius ([geometry and photocentre caveat](https://www.aanda.org/articles/aa/pdf/2023/04/aa44144-22.pdf#page=4)). Fit out position, proper motion, parallax, colour and an unrestricted projected orbit for the known giant. Test both orbital senses and node angles every 0.1°. Retain a mass if some node lies inside the nominal two-coefficient 95% Gaussian ellipse for that sense and inclination. Mass grids bracket the upper edge; conditional pointwise screen, not a population posterior or universal exclusion.

67 visits, 32 groups split at >1 day, catalogue parallax 20.552 mas, 1.18 solar masses. Primary assumption: 55 µas common uncertainty per group plus visit errors. Giant-only residual χ² 62.1/57. Leading solution 3.800960 d, K 2.92 m/s: projected radius 0.021 µas. A 13 Jupiter-mass body requires i ≈ 0.111° from face-on; even 80 Jupiter masses (0.019°, 64 µas) can pass. Upper edge ~88–89 Jupiter masses for this period and up to 118–119 across five periods. With acceleration, 80 µas correlated floor and 1.25 solar masses the envelope reaches ~146–148. These thresholds depend on the assumed error covariance, a dark secondary, fixed RV elements and no additional motion. Not a mass determination.

**Decision:** keep as an unconfirmed precision-RV lead. The seasonal replay supports a recurrent signal, not necessarily a planet. The [NASA listing](https://exoplanetarchive.ipac.caltech.edu/overview/HD%20153950) shows the known b at 499.4 days; absence of a second listing isn't proof of novelty. A later precision RV season with the predictions fixed first, deliberately sampled at different local hours, would add something these checks cannot. No new observations and no email.
