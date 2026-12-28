# TIC 357497707 — Can a brown dwarf still fit?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **Yes.** A dark 20-Jupiter-mass companion with eccentricity 0.40 and periastron angle 350° fits the TESS dips and remains compatible with both velocity datasets. Even 40 Jupiter masses at eccentricity 0.60 and 340° passes the checks below. Larger circular companions face stronger tension. No mass measurement, validated upper limit, planet probability or detection follows.

[Velocity comparison and phase coverage](inventory.jsonl#L11) · [Transit fits](inventory.jsonl#L9) · [Spectral replays](inventory.jsonl#L7) · [Tidal checks](inventory.jsonl#L5) · [Phase grid](inventory.jsonl#L2)

## Data and method

Checked the project diary, coverage guide, TESS target list, run index, matching inventories and recent local results for TIC 357497707, Gaia DR3/DR4 1317934702171679616 and 2MASS J16260231+2933321. Reused the [26 TESS events](../gaia-ep-reserve-shape-20261212/RESULTS.md) in sectors 24, 25, 51, 52, 78 and 79, [62 Gaia RVS crossings](../tic357497707-public-rv-20261223/RESULTS.md) in 44 visits and [two calibrated LAMOST nights](../tic357497707-plate-rv-20261226/RESULTS.md) (820316043 and 826208222). April minus June measured +0.13 ± 4.92 km/s. No new observations. The same spectra support both Gaia diagnostics below.

The previous eccentric test held the secondary at 0.0901 solar masses. Here [tracks.py](inventory.jsonl#L10) fits a dark body at one Jupiter mass and ten masses from 13 to 80 Jupiter masses. Use each mass in Kepler's law. Hold host mass and radius at 1.00536 and 0.93583 solar, refit radius ratio, impact, timing, period and two late aperture scales to all 2,248 primary cadences. Compare a circular orbit with eight illustrative eccentric orientations informed by the stellar tests, 99 fits altogether. No assumed age, mass-radius relation or companion spectrum. Recompute the host velocity and the original template fit at each orbit, profiling line depth, width and systemic velocity.

## Results

Positive Gaia gain favours the trial velocity over stationary lines. The TESS column gives the change in robust loss from the host-only mass approximation, lower is better. The last column compares the predicted tide to each extraction, in estimated errors. The reductions share pixels.

| Mass in Jupiters | e, ω | K (km/s) | April − June (km/s) | Gaia gain | TESS change | Tide gap, primary / alternate |
|---:|---|---:|---:|---:|---:|---:|
| 13 | circular | 1.81 | +3.28 | −0.58 | −0.05 | −0.69 / +0.85 |
| 20 | circular | 2.77 | +5.02 | −1.50 | −0.08 | −0.58 / +0.89 |
| 40 | circular | 5.47 | +9.92 | −6.75 | −0.16 | −0.29 / +1.01 |
| 80 | circular | 10.68 | +19.37 | −25.75 | −0.30 | +0.28 / +1.25 |
| 20 | 0.40, 350° | 3.02 | +4.14 | +0.54 | −0.25 | +0.63 / +0.29 |
| 40 | 0.60, 340° | 6.83 | +1.61 | +1.14 | −0.03 | +1.28 / +0.71 |
| 60 | 0.60, 340° | 10.13 | +2.39 | −0.69 | −0.10 | +1.99 / +1.51 |
| 80 | 0.60, 340° | 13.34 | +3.16 | −3.58 | −0.18 | +2.59 / +2.37 |

The 20-Jupiter-mass eccentric example has radius 1.102 Jupiter radii and duration 2.532 h. The alternate extraction also fits, with change −0.39. [Phase analysis](inventory.jsonl#L6) repeats the previous eclipse-masked, cycle-detrended equilibrium-tide and beaming test at each mass. Its predicted peak-to-peak tide of 0.184 parts per thousand is poorly constrained. Both tests assume the measured star hosts the transit. The [projected pair](../tic357497707-motion-20261226/RESULTS.md) is a separate question.

## Velocity sensitivity

[Replay code](inventory.jsonl#L8) projects the exact template shift minus its stationary value through the same masked continuum and free common spectrum as the earlier derivative test, using 58,856 pixels. Fit a multiplier on that projected shift. One represents the predicted motion, zero represents no motion. Use 8,192 whole-visit sign draws on the residuals under multiplier one. Compare the observed signed score to the lower tail of these draws. For a joint diagnostic, weight the Gaia multiplier by its visit-cluster inverse variance and add the LAMOST contrast with an independent Gaussian error, integrating that error over each draw. These conditional fractions measure sensitivity to unusually weak motion under the assumed track. The template and nuisance projection are fixed. Sign symmetry, independence and the calibration errors are approximate. No calibrated exclusion or posterior can be inferred.

| Model | Gaia lower tail | Joint lower tail |
|---|---:|---:|
| 13 circular | 0.261 | 0.179 |
| 20 circular | 0.135 | 0.068 |
| 40 circular | 0.010 | 0.001 |
| 20 at e = 0.40, 350° | 0.370 | 0.230 |
| 40 at e = 0.60, 340° | 0.226 | 0.219 |
| 60 at e = 0.60, 340° | 0.080 | 0.074 |

The derivative fit reproduces +0.40 ± 2.23 km/s and reverses sign between halves. The 20-Jupiter-mass circular joint tail moves from 0.019 to 0.368 across halves using the same two LAMOST nights. In contrast the 20-Jupiter-mass eccentric example stays between 0.151 and 0.353 and the 40-Jupiter-mass eccentric example between 0.126 and 0.371 across all sensitivity variants, including temporal splits, clean crossings, line widths, systemic offsets, ±20% line strengths and 5 km/s additional ground error. An exact injected circular 20-Jupiter-mass template shifts the fitted multiplier by one after projection. This checks the algebra only. The scores share observations and cannot be multiplied.

## What new spectra could settle

[Coverage code](inventory.jsonl#L3) compared 761 symmetric four-phase designs, maximizing the smallest predicted range of velocities in an eccentricity grid. The best sampled phases were **0.06, 0.38, 0.62 and 0.94** relative to primary conjunction, allowing each visit to vary by ±0.015 cycles (about 65 minutes). A finer check used 57,601 orbits, e = 0 to 0.80 in 0.005 steps and ω every degree. For inclinations ≥80° the 13-Jupiter-mass examples gave a minimum span of 1.458 km/s, while the largest one-Jupiter-mass span was 0.462 km/s. Two quadrature visits alone can give almost no contrast in an eccentric orbit. The four phases would be useful with precise, same-instrument measurements and line-profile checks. These are point-velocity predictions in a finite grid, with no visibility or exposure-time model. No spectra requested or scheduled.

## Analysis record

Offline tests in order · [tracks](inventory.jsonl#L10) → [replay](inventory.jsonl#L8) → [phase](inventory.jsonl#L6) → [coverage](inventory.jsonl#L3) → [figure](inventory.jsonl#L4). The analysis used the Python 3.14 orbital environment with NumPy 2.5.5, SciPy 1.18.1, Astropy 8.0.3, batman-package 2.5.2, setuptools 84.2.1, pyarrow 26.0.1 and Matplotlib 3.11.2. All four numerical outputs reproduced byte for byte. The code checks input hashes, observation identities, circular reference fits and exact velocity differences.
