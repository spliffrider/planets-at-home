# TIC 357497707 — Can a moving background binary still hide in the Gaia images?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **Yes, if the relative motion is small enough in the example tested.** In a sample built from nearby stars, the tracks that passed all four image-width checks started within 20 milliarcseconds (mas) of the foreground star at J2017.5 and moved at 4.85–8.84 mas/year relative to it. An explicit test with zero relative proper motion also passed. These speeds and separations describe simulated examples. Gaia has not detected a second star here.

[Trajectory results](inventory.jsonl#L5) · [Direction checks](inventory.jsonl#L2) · [Velocity and tidal tests](../tic357497707-plate-rv-20261226/RESULTS.md)

## What changed

I checked the project coverage guide, TESS target list, diary, inventories and recent runs for TIC 357497707, Gaia DR3/DR4 1317934702171679616 and 2MASS J16260231+2933321. The [December 12 field query](../tic357497707-alignment-20261212/inventory.jsonl#L3) and motion script (`check_357_motion.py`) existed without a saved result. I ran that analysis offline and added an image-width test using the **same trajectory** that predicts the brightness and positional shifts.

The [photometric example](../tic357497707-blend-20261212/RESULTS.md) places a foreground star at 545 pc and an eclipsing pair at 1,459 pc. The pair supplies 25.50% of the total Gaia G light. Use the existing flex-projected-360 parameters and the same three [in-eclipse positions](../tic357497707-astrometry-20261212/RESULTS.md), [G fluxes](../gaia-ep-reserve-phot-20261212/RESULTS.md) and [off-eclipse image profiles](../tic357497707-ipd-20261212/RESULTS.md). The TESS model came from sectors 24, 25, 51, 52, 78 and 79. All Gaia products from a single crossing share observations.

## Motion and brightness

The [field sample](inventory.jsonl#L4) contains 2,724 DR4 sources with G < 19.5 in the 100–1,800 arcsec annulus. Select comparison stars within 0.5 mag of G = 15.625 and within 0.20 mas of the assumed background parallax after subtracting the catalogue's tentative bias. Seventy have measured motions. Their velocities on the sky serve as examples only. None is proposed as the unresolved source. Subtract the observed blend motion and divide by the foreground light fraction to obtain each relative motion. Include the difference of −1.150 mas in annual parallax.

At each motion, fit the initial separation from the three eclipse shifts. The residual constrains just one projection of relative proper motion, along (−0.846 east, +0.532 north), to +5.59 ± 19.01 mas/year under linear flux weighting. **All 70 motions** are within 1.96 nominal errors on this test alone. Sample 256 equal-area spiral points in each fitted positional ellipse, whose reference semiaxes are 14.97 and 19.48 mas. This sampling uses the measured eclipses, so the grid has no interpretation as a random population.

The [motion replay](inventory.jsonl#L7) models the foreground star as a point lens with Einstein angle 2.87 mas, including both [lensed images and their magnifications](https://iopscience.iop.org/article/10.1088/0004-637X/784/1/64). Use the actual Gaia parallax factors, with Earth positions as an approximation for seven missing photometric factors. Require the predicted peak above the median at 79 masked G epochs to stay below 11.98 parts per thousand, the observed maximum plus three robust scatter estimates. Fit away the same five astrometric parameters, colour and scan harmonics on 94 baseline crossings as before. Require less than 9 additional weighted squared residual units outside eclipses and a three-position quadratic residual below 7.815 in eclipse. Condition on the measured total flux losses and require each inferred intrinsic eclipse depth to be between zero and one. The intrinsic depths may vary independently here. These are exploratory filters.

## Image widths along the same paths

For each remaining trajectory, place copies of the fitted light profile at the luminous foreground star and both lensed images. Conserve total normalized flux, centre the mixture at the predicted photocentre and restore the original pixel residuals. Use 714 windows over 48 visits. Subtract the predicted change in the tapered second moment from the observed one and test the residual six scan harmonics against the previous 95th percentile of 2,499 whole-visit sign draws. Repeat for two taper widths and two nuisance models. The four versions share data. Passing any or all gives a sensitivity range, with no combined confidence level.

| Motion sample | Paths tested | Position and flux checks passed | Also pass ≥1 width test | Also pass all 4 |
|---|---:|---:|---:|---:|
| Reference | 17,920 | 4,577 | 168 | 35 |
| Uncorrected comparison parallaxes | 18,176 | 4,811 | 175 | 35 |
| Twice as many starting points | 35,840 | 9,176 | 342 | 80 |
| Twice the ellipse semiaxes | 17,920 | 1,642 | 88 | 9 |

The 35 reference paths use just three motion vectors. The eight motion vectors passing at least one width variant reach 12.93 mas/year. In a separate [grid of directions](inventory.jsonl#L3), 268 of 512 co-moving examples passed all four. For speeds from 2.5 through 30 mas/year sampled every 30° in direction, with 128 positions per direction, none of the tested speeds ≥10 passed all four. At 15 mas/year nine paths still passed at least one variant. This grid misses some orientations and separations.

## Interpretation and reproducibility

The three representative field-based paths in the output would reach roughly 43, 77 and 84 mas by J2027.0 under linear motion without annual parallax. A co-moving example stays near 11 mas. The modeled G contrast is about 1.16 mag. These are useful scales for evaluating high-resolution imaging. A non-detection at 40 mas alone would leave closer pairs unresolved.

The width response uses empirical single-source profiles that may already include extra light. Separate Gaia windows, nonlinear centroid response, colour differences, internal motion of the binary and a different flux fraction can change the result. The sample counts and the raw surface-density diagnostics in the saved files **cannot give a false-positive probability**. No statement about bound systems, the companion mass, or discovery priority follows.

[Joint analysis](inventory.jsonl#L6) and [extra directions](inventory.jsonl#L3) used NumPy, SciPy and Astropy, with the joint model fitted first. The joint code verifies the prior image checksum, crossing identities, six-harmonic vectors and pre-width counts. All inputs came from the existing project. No new observations were requested for this test.
