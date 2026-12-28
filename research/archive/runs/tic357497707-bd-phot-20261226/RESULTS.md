# TIC 357497707 — What can TESS exclude about a brown dwarf?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **A brown dwarf remains possible.** The dips are too deep for three specific compact, older models under the adopted host and light calibration. A larger companion at the same mass fits. TESS lacks the precision to settle the mass from stellar motion, tides or a secondary eclipse.

## How large must the occulting disk be?

[Depth checks](inventory.jsonl#L2) · [Code](inventory.jsonl#L3). Average the central ±36 minutes of each predicted transit with ≥2 measurements there. Fit a separate line to points 0.128–0.26 days from each centre on both sides. Weight events by the estimated noise including that of the local baseline. Take the largest of the formal, sector and cycle jackknife errors. The reductions share pixels.

| TESS reduction | Events | Central loss, parts per thousand |
|---|---:|---:|
| Early PSF | 19 | 16.52 ± 0.75 |
| Same PSF before TGLC calibration | 19 | 16.28 ± 0.79 |
| Early aperture | 19 | 17.85 ± 0.69 |
| Later core | 6 | 13.97 ± 1.99 |
| Later wide aperture | 6 | 14.47 ± 1.15 |

A dark disk on the brightest part of a smooth, limb-darkened star gives the largest instantaneous loss. Exposure averaging, ordinary dilution and a noncentral path can only reduce it. Eccentricity can change the timing and speed but cannot increase that geometric maximum. For the adopted 0.9358 solar-radius star with quadratic limb darkening (0.32, 0.24), the early PSF central value requires at least 0.1112 solar radii. Subtracting twice its estimated error still requires 0.1060. Treat these as sensitivity checks because errors in the light scale and surface brightness can change the answer.

[Primary refits](inventory.jsonl#L7) · [Code](inventory.jsonl#L8). At a fixed mass, refit period, epoch, impact parameter and late depth scales, comparing a free radius with values from the [cached BHAC15 grid](../tic441636652-physical-20261212/inventory.jsonl#L1). Use the same circular model, local baselines, robust loss and five exposure subsamples as the [December primary fits](../gaia-ep-reserve-shape-20261212/RESULTS.md). Include the tabulated temperatures through the project's approximate 600–1,000 nm photon-weighted blackbody flux ratio. The Gaia DR4 FLAME single-star age estimate is 4.04 Gyr, with tabulated lower and upper values of 1.49 and 7.35 Gyr. That age is conditional on the stellar model.

| 4 Gyr model in Jupiter masses | Tabulated radius in solar units | Largest central loss, parts per thousand | Radius increase needed at best fit |
|---:|---:|---:|---:|
| 73.33 | 0.090 | 10.83 | 26% |
| 75.42 | 0.091 | 11.07 | 24% |
| 78.57 | 0.092 | 11.32 | 23% |

All three fixed radii lose to the free-radius model on 16 of 19 early events and in every sector overall. The largest possible loss rises to 12.23 parts per thousand with a smaller host (0.9154 solar radii) and stronger limb darkening (0.45, 0.15). Allowing the early measured losses to be 1.51–1.58 times the true model losses, with separate late scales, removes the nominal fit penalty. This quantifies the size of the calibration error required. No such error has been established. A younger age or extra radius inflation weakens the test. The 4 Gyr table stops at 73.33 Jupiter masses. **No extrapolation to lower masses.** The free-radius solutions at 13–80 Jupiter masses span 0.1132–0.1136 solar radii and differ by less than 0.25 robust loss units.

## Extending the test to 13–80 Jupiter masses

The [Sonora Bobcat evolution tables](https://zenodo.org/records/5063476) cover the lower masses missing from the older BHAC15 table. These models assume cloudless objects cooling without irradiation. The candidate would orbit close to a luminous star. Treat this as a test of a particular set of radii. It supplies no general mass limit. The age and stellar radius also assume a single host.

[Retrieval](inventory.jsonl#L6) · [Fits and numerical limits](inventory.jsonl#L12) · [Analysis](inventory.jsonl#L10). The published checksum matched the 950,605-byte evolution and photometry archive. Read only the three solar C/O age tables within it. Interpolate radius and temperature linearly in mass and log age between tabulated values. For each of the three metallicities, search all mass and age knots and endpoints from 13 to 80 Jupiter masses and 1.486 to 7.353 Gyr. These are the tabulated Gaia age bounds, used as an illustration. The largest model radius in that range is 0.10661 solar radii at 13 Jupiter masses, 1.486 Gyr and solar composition. This is just above the 0.10604 lower sensitivity check from the early light curve.

| Age (Gyr) | Jupiter masses | Solar-composition radius (solar) | Maximum central loss (parts per thousand) | Radius increase to best circular fit | Increase for smaller host and stronger limb darkening |
|---:|---:|---:|---:|---:|---:|
| 1.49 | 13 | 0.10661 | 15.19 | 6.6% | 3.4% |
| 1.49 | 20 | 0.10088 | 13.61 | 12.6% | 9.2% |
| 1.49 | 40 | 0.09231 | 11.39 | 22.9% | 19.1% |
| 4.04 | 13 | 0.10288 | 14.15 | 10.4% | 7.1% |
| 4.04 | 20 | 0.09742 | 12.69 | 16.6% | 13.1% |
| 4.04 | 40 | 0.08760 | 10.26 | 29.5% | 25.5% |

The early mean depth is 16.52 ± 0.75 parts per thousand. At 4.04 Gyr, even a central dark 20-Jupiter-mass model falls short by 3.83 parts per thousand. Changing orbital speed cannot fix this depth. Matching the *full* 26-event profile at the fixed 4.04 Gyr radius requires an early depth rescaling of 1.36 in the circular fit. The [eccentric velocity example](../tic357497707-bd-velocity-20261226/RESULTS.md) works with a free, larger radius.

At 1.49 Gyr and 13 Jupiter masses, the smaller host (0.9154 solar radii, 0.9602 solar masses) with stronger limb darkening allows 16.41 parts per thousand. Its fixed-radius circular fit loses just 2.85 robust cost units against the free-radius version. This combines favourable stellar parameters without imposing their joint age covariance. A separate 0.4 Gyr example lies outside the adopted age range. The data favour a larger body than standard older cooling models predict. Uncertainty in the age, illumination, stellar surface brightness and depth calibration still matters.

The [sonora](inventory.jsonl#L10) module followed the three steps below and used the archived file. The second offline run reproduced the stored output exactly.

## Can the light curve measure mass separately?

[Phase fits and injections](inventory.jsonl#L4) · [Code](inventory.jsonl#L5). Use the [20 Jupiter-mass primary fit](../tic357497707-public-rv-20261223/RESULTS.md) for the circular clock, chord and late light scales. Fit Doppler beaming (sine), ellipsoidal variation (negative second cosine), a uniform-disk secondary at half phase and the four remaining sine/cosine terms through the third harmonic. Exclude ±0.115 days around primary. Use quadratic baselines for stretches at least 0.9 periods long separated by gaps above 0.7 days. Propagate formal and whole-cycle and whole-sector deletion errors through the joint two-amplitude template and keep the largest. Use the same illustrative coefficients as the [stellar tide test](../tic357497707-plate-rv-20261226/RESULTS.md), 4 for beaming and 1.3 for tides.

| Quantity | Beaming (ppm) | Ellipsoidal (ppm) | Secondary depth (ppm) |
|---|---:|---:|---:|
| Predicted at 13 Jupiter masses | 24 | 19 | depends on luminosity |
| Predicted at 20 | 37 | 29 | depends on luminosity |
| Predicted at 80 | 142 | 111 | depends on luminosity |
| Early PSF | −7 ± 115 | +163 ± 185 | −916 ± 835 |
| Six sectors, PSF and core | +717 ± 945 | +240 ± 377 | −884 ± 588 |
| Six sectors, aperture and wide | +165 ± 178 | −22 ± 200 | −155 ± 585 |

The first sine in the PSF and core fit ranges from −48 to +986 ppm when dropping one sector. Negative secondary depths mean apparent brightening. No consistent signal follows. At this radius the approximate thermal depth is 3 ppm at 1,500 K and 48 ppm at 2,000 K, before reflection. These example temperatures do not assign a mass. Signed injections of the 20 and 80 Jupiter-mass signals and 100 and 1,000 ppm occultations in the extracted reference series recovered 99–102% of each added coefficient. This checks analysis response only. Earlier extraction losses, stellar variability, atmospheric emission and inaccurate dilution remain possible.

## Reuse and reproduction

Checked the project coverage, TESS target index, diary, inventories and recent runs for TIC 357497707, Gaia DR3/DR4 1317934702171679616 and 2MASS J16260231+2933321. Reused the same hashed sectors 24, 25, 51, 52, 78 and 79 as the [earlier harmonic test](../gaia-ep-reserve-tides-20261212/RESULTS.md) and 26 primary windows in the shape fits. The tighter central check has 25 usable events. No additional target data or independent detections. No constraint here on a faint eclipsing pair behind the star.

Module records in execution order · [phase](inventory.jsonl#L5) → [radius](inventory.jsonl#L8) → [depth](inventory.jsonl#L3). The software matched the environment specified in the [velocity report](../tic357497707-plate-rv-20261226/RESULTS.md). All three offline replays reproduced their stored outputs.
