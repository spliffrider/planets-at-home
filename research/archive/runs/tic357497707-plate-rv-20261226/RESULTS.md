# TIC 357497707 — Calibrating two velocities and testing eccentric stellar orbits

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **Retain as a high-priority transit candidate.** The estimated instrument offset explains almost all the difference between the two LAMOST nights. The corrected velocities still allow a brown dwarf. A star on a circular 3.0079-day orbit would produce much more motion. Some eccentric stellar orbits fit the dips and two velocities, but their predicted tidal variations look too strong in TESS under the model tested. A [close projected pair](../tic357497707-motion-20261226/RESULTS.md) remains possible. No confirmation, calibrated planet probability, mass limit or claim of priority.

[Comparison chart](inventory.jsonl#L7) · [Calibration](inventory.jsonl#L4) · [Orbit fits](inventory.jsonl#L38) · [Tidal checks](inventory.jsonl#L41) · [Injected signals](inventory.jsonl#L8)

## Data and scope

Checked the project coverage, TESS target list, diary, prior reports and inventories and recent local runs by TIC, Gaia DR3/DR4 1317934702171679616, 2MASS J16260231+2933321, LAMOST visit and plate identifiers. Checked comparison IDs against the project target lists and inventories. The [December 23 mass study](../tic357497707-public-rv-20261223/RESULTS.md) compared circular dark companions and reported an unknown LAMOST inter-mode offset.

New catalogue queries concern **comparison stars only**. All target data are reused. The [original LAMOST visits](../gaia-ep-reserve-external-20261212/RESULTS.md) are 820316043 on 17 April 2020, plate HD163226N274234B01, spectrograph 16, and 826208222 on 15 June, plate NT162205N305331M01, spectrograph 8. Use the low-resolution LASP velocity and one copy of the coadded medium-resolution combined-arm RV_BR1. The repeated arms, exposures and coadd do not constitute separate nights. The [LAMOST documentation](https://www.lamost.org/dr12/v2.0/doc/mr-data-production-description) explains the remaining exposure and fibre systematics after spectrograph calibration.

## Measuring the velocity offset

[Plate and DR3 queries](inventory.jsonl#L40) · [DR4 queries](inventory.jsonl#L26) · [Calibration code](inventory.jsonl#L2). The initial DNS failures and two HTTP 200 responses with XML error status were superseded by successful [low](inventory.jsonl#L31) and [medium](inventory.jsonl#L36) comparison queries. Each lookup excludes the target. The plates returned 98 and 162 other unique Gaia IDs on the same spectrographs, with no overlap. DR3 had 33 and 146 velocities. Use the probable DR3–DR4 association table and require one-to-one matches. DR4 had 77 and 160 velocities.

Use separations below 2 arcsec, G agreement within 0.15 mag, RUWE < 1.4, BP−RP from 0.55 to 1.60, at least five Gaia velocity visits, positive Gaia velocity error ≤3 km/s, and absolute LAMOST RV <500 km/s. Exclude DR4 velocities flagged as invalid or double-lined and require all_source_rvs origin. Reject DR3 RV variability p-values ≤0.01 where available. Require LRS g-band S/N ≥50 and velocity error ≤10 km/s, MRS red S/N ≥25, velocity error ≤3, zero combined velocity flag and no bad arms. Use the unweighted median LAMOST minus Gaia difference per configuration and bootstrap the comparison stars separately 12,000 times.

| Quantity (km/s) | April, low resolution | June, medium resolution |
|---|---:|---:|
| Target catalogue RV | +33.10 ± 4.59 | +37.00 ± 1.43 |
| DR4 controls retained | 10 | 73 |
| Median offset ± bootstrap SD | −4.79 ± 1.00 | −0.76 ± 0.26 |
| Robust scatter about median | 2.25 | 1.59 |
| Corrected central RV | +37.89 | +37.76 |

The calibration offset difference is **−4.03 ± 1.03 km/s**. Subtracting that from the observed −3.90 ± 4.81 gives **+0.13 ± 4.92 km/s** (April minus June). Combine the target catalogue errors with the bootstrap uncertainty in quadrature. This omits template and fibre-specific systematics, possible comparison binaries and correlations. A few matching controls cannot guarantee the target's own zero point.

Only one [DR3 low-resolution control](inventory.jsonl#L6) passed the original cuts, so no DR3 offset was estimated there. DR4 provides the reference comparison under those same precision cuts. Relaxing the Gaia error limit to 6 km/s gives +0.07 ± 4.90 with [DR3](inventory.jsonl#L3) and −0.52 ± 5.03 with [DR4](inventory.jsonl#L5). DR4 reference subsets matched by colour, G magnitude or fibre number give −0.02, +0.50 and −0.23 km/s. These checks share observations.

For a circular transit of the measured star, April minus June equals 1.813 times the signed velocity semi-amplitude using the [26-event TESS timing](../gaia-ep-reserve-shape-20261212/RESULTS.md) and saved approximate observation midpoints. The signed result is +0.07 ± 2.71 km/s. One and twenty Jupiter masses predict differences of **+0.25 and +5.02 km/s**. The measurement cannot reliably separate them. Do not combine with previous Gaia diagnostics as a formal mass posterior.

## Which stellar orbits can mimic the dips?

[Orbit code](inventory.jsonl#L39) reuses the 335 [corrected v2 stellar tracks](../gaia-ep-reserve-20261212/RESULTS.md#can-eccentricity-rescue-a-stellar-companion) that passed the earlier approximate duration filter. Keep the 5 Gyr stellar example fixed at 0.09010 solar masses, radius ratio 0.12087 and primary light fraction 0.99962. Adopt primary mass 1.00536 and radius 0.93583 in solar units. At each eccentricity and periastron angle refit period, time of conjunction, impact parameter and two late aperture scales to the full eccentric primary shape, including ingress, egress and five sub-exposures. Reuse 2,248 measurements in 26 TESS events, sectors 24, 25, 51, 52, 78 and 79. Reproject the same 62 Gaia spectra using each refitted orbit and recompute the LAMOST contrast without fitting those velocities.

All 335 tracks fit the Gaia spectra less well than zero reflex in this template comparison. The circular star predicts **+22.66 km/s**, while the best spectral fit among these stars (e = 0.60, ω = 340°, index 431) predicts **+3.69 km/s**. The latter fits the TESS primary nearly as well as a dark transit, with robust cost difference −0.22, and loses 6.11 spectral fit units to zero reflex. Its alternate aperture cost difference is +8.14. These scores have different meanings and are not added.

For further checks keep 11 eccentric examples with spectral loss ≤12, primary cost increase ≤10 and LAMOST residual within twice the estimated error. Include the circular example as a comparison. These exploratory tolerances follow inspection of the original results. No completeness or significance attaches to the selection.

## Searching for the predicted changes between eclipses

[Tidal code](inventory.jsonl#L42) · [Recovery checks](inventory.jsonl#L9). The [earlier harmonic test](../gaia-ep-reserve-tides-20261212/RESULTS.md) used a circular waveform. Here the star's shape should vary most around closest approach. Use the [corrected equilibrium-tide shape](https://academic.oup.com/mnras/article/534/1/281/7754187) with the project's illustrative coefficient 1.3, scaling with mass ratio and inverse separation cubed, plus first-order beaming at the fitted orbital velocity. Exclude ±0.115 d around primary and at least ±0.07 d around predicted secondary. Integrate over cadence, apply fit-specific late aperture scaling, project out a line per cycle and sector, reject extreme residuals, and fit a signed multiplier. One means the full predicted tide. Zero means no detected response to that template after the adopted beaming correction. Use the largest of the nominal error and whole-cycle and whole-sector jackknife errors.

| e, ω | Predicted peak-to-peak tide (parts per thousand) | Fitted multiplier | Other aperture |
|---|---:|---:|---:|
| 0, circular | 0.26 | +0.65 ± 0.73 | −1.34 ± 1.69 |
| 0.55, 330° | 2.05 | −0.18 ± 0.48 | +0.32 ± 0.44 |
| 0.60, 340° | 2.71 | +0.04 ± 0.32 | +0.34 ± 0.22 |
| 0.65, 340° | 3.99 | +0.03 ± 0.22 | +0.25 ± 0.23 |
| 0.70, 340° | 6.26 | +0.01 ± 0.18 | +0.22 ± 0.27 |
| 0.75, 330° | 11.37 | +0.18 ± 0.13 | +0.22 ± 0.14 |

For index 431 the 10,691 measurements span 28 cycles and six sectors. The early and late results are −0.11 ± 0.41 and +0.28 ± 0.82. Dropping one sector at a time gives −0.22 to +0.18. Injecting the nominal signal into the extracted light curves before clipping and detrending increases the fitted amplitude by 0.968 in the primary extraction, 0.979 in the alternate extraction and 0.966 in uncalibrated early PSF data. This tests the analysis after extraction. It cannot measure losses earlier in the TESS pipeline.

All 11 eccentric templates give lower central amplitudes than predicted in both reductions. The highest eccentricities are especially strained. Lowering the coefficient to 0.8 puts the prediction for index 431 only 1.81 estimated errors away. Aperture, baseline, uncalibrated fluxes, beaming and reflection change the result. A static tide can fail during rapid passages. Neither these diagnostics nor the small set of eccentricities rules out every stellar orbit. The two reductions share pixels. A diluted eclipsing pair needs its own waveform and light fractions.

## Decision and reproduction

Keep the target. The most useful new evidence would be high-precision spectra from one instrument at several phases with line-profile checks, plus high-resolution imaging sensitive to the separations in the [motion study](../tic357497707-motion-20261226/RESULTS.md). No outreach or new target exposures.

The offline analysis reused the previous archive queries. Module records in order · [calibrate](inventory.jsonl#L2) → [orbits](inventory.jsonl#L39) → [tides](inventory.jsonl#L42) → [controls](inventory.jsonl#L9) → [figure](inventory.jsonl#L27). The Python 3.14 environment for the orbital tests used NumPy 2.5.5, SciPy 1.18.1, Astropy 8.0.3, batman-package 2.5.2, setuptools 84.2.1 and pyarrow 26.0.1. The figure also requires Matplotlib. The offline checks reproduced the stored numerical outputs and figure.
