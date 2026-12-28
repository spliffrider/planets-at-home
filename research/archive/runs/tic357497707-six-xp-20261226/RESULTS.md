# TIC 357497707 · Does the hidden pair fit the mean spectrum?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **The original mixture fits the Gaia spectrum and infrared light worse than a single star. A small change in the assumed stellar masses largely closes the gap while preserving the TESS eclipses.** The six sky trajectories share one stellar model, so this is one test. It cannot remove six paths independently or determine whether the companion of a single star is a brown dwarf.

[Flux comparison](inventory.jsonl#L21) · [Calibration](inventory.jsonl#L6) · [Stellar fits](inventory.jsonl#L18) · [Alternative mixtures](inventory.jsonl#L2) · [Age and dust checks](inventory.jsonl#L4) · [TESS replay](inventory.jsonl#L15)

## The observable difference

All [six trajectories](../tic357497707-af-controls-20261226/RESULTS.md) use the [projected example](../tic357497707-blend-20261212/inventory.jsonl#L11) named flex-projected-360. It assigns 74.50% of Gaia G to foreground star C at 544.93 pc. An eclipse of A by B at 1458.65 pc provides the dip. With the archived temperatures, distances, G and Ks magnitudes and component fractions, the model underpredicts median 392–582 nm flux by about 3.6% and overpredicts Ks by 7.5%. The nominal single-star model gives a closer match.

[Figure record · Comparison of model excess flux over measured Gaia and 2MASS flux](inventory.jsonl#L21)

The table gives spectral scores. Lower is better **within a row**. Each includes the squared residuals using the full covariance and a log-determinant adjustment for the model uncertainty. Geometry tolerances guide the search and are reported separately in the JSON files. These scores are conditional fits, with different free parameters, prior selection and shared photons. They have no direct probability interpretation.

| Data and error assumptions | Single star | Archived light mixture | Original masses on stellar tracks | Tracks allowing ±7% masses |
|---|---:|---:|---:|---:|
| DR4 + JHKs, 2% optical floor | 48.83 | 68.10 | 121.19 | 52.67 |
| DR3 + JHKs, 2% | 29.81 | 50.04 | 91.92 | 35.01 |
| DR4 optical only | 45.40 | 57.43 | 81.65 | 48.52 |
| DR4 optical shape with free overall scale | 45.08 | 54.31 | 48.43 | 47.00 |
| DR4 + JHKs, 1% | 104.36 | 133.01 | 205.09 | 114.97 |
| DR4 + JHKs, 3% | 29.65 | 45.07 | 92.25 | 32.43 |
| DR4 + JHKs, 2% plus 3% correlated over 55 nm | 40.64 | 47.57 | 99.37 | 41.59 |

The native grid at the original masses struggles with absolute brightness. It predicts radius 0.773 solar for C at the youngest age available, compared with 0.732 in the archived solution. Its optical shape fit scales the whole model down to 84.8% of its predicted light. Rescaling each star to the old radii at fixed masses gives a spectral score of 67.65. Separately, perturbing the two bright temperatures by up to 100 K and their absolute Ks by up to 0.05 mag while holding G fixed gives 56.01. This last test allows a different stellar colour calibration.

## A nearby mixture that also fits the eclipse

The [alternative calculation](inventory.jsonl#L3) keeps both distances and searches within ±10% of each mass. It also targets the original G share, diluted area ratio and orbital size relative to A's radius. In [alternatives.json](inventory.jsonl#L2), use models → twinlight. Its spectral score is **51.55**, against 48.83 for a single star. The original, adjusted and single-star optical RMS residuals are 3.14%, 2.15% and 2.13%. The optical and infrared data alone provide little separation of these last two models.

| Adjusted star | Mass, solar | Radius, solar | Temperature, K | G share | TESS share |
|---|---:|---:|---:|---:|---:|
| C, foreground | 0.81335 | 0.71786 | 5323 | 0.74511 | 0.75848 |
| A, eclipsed | 1.00343 | 0.92187 | 5835 | 0.25457 | 0.24088 |
| B, eclipsing | 0.20113 | 0.22561 | 3010 | 0.00031 | 0.00063 |

The G-weighted parallax is 1.54210 mas. The foreground mass falls by 7.57%, which changes gravitational lensing. This is a new stellar alternative requiring fresh position, width, brightness and velocity tests. Its nominal ages for C and A/B are 0.50 and 1.48 Gyr, metallicities −0.244 and −0.020, ZGR23 reddenings 0.000 and 0.010. Both the low foreground age and zero reddening touch bounds. Requiring both ages ≥2 Gyr and foreground E ≥0.01 gives score 54.39 after refitting, increasing to 68.47 at ≥5 Gyr. These are sensitivity tests. The single-star fit itself reaches the upper 10 Gyr age limit.

[Replay](inventory.jsonl#L16) reuses the 26 TESS events, the original exposure integration and robust local baseline fits. At the old impact parameter, ephemeris, e = 0.23409, ω = 360° and sector factors, recompute the orbital size, inclination and radius ratio. The adjusted pair gives **16.82 parts per thousand and 2.755 hours** against 16.80 and 2.752 for the original pair. Durations are first to fourth contact of each stellar model. Their extra light-curve costs relative to the same single-host reference are +5.35 and +5.36. The earlier ±7% unconstrained-depth case in the table gives +10.66, improving to +5.39 after constraining geometry in the shaped example. No extra observing nights. These fits have not repeated all the secondary eclipse, line or tide tests.

## Data and assumptions

Checked the project coverage guide, run index, diary, TESS table, project files and recent reports for Gaia DR4/DR3 1317934702171679616, TIC 357497707 and 2MASS 16260231+2933321. The [epoch spectra](../tic357497707-six-colour-20261226/RESULTS.md) and derived stellar parameters were available previously. [Retrieved](inventory.jsonl#L20) only the missing [DR4](inventory.jsonl#L13) and [DR3](inventory.jsonl#L10) mean XP coefficients, retaining initial failed receipts. Verified each source and reused [2MASS](../tic357497707-blend-20261212/inventory.jsonl#L2). Both archives are under 16 kB.

[Calibration](inventory.jsonl#L7) follows [the earlier XP method](../tic441636652-meanxp-20261212/RESULTS.md). GaiaXPy 3.0.0 provides 61 correlated samples every 10 nm over 392–992 nm. Median DR4/DR3 flux ratio 0.997, 10th to 90th percentiles 0.977–1.016. Both releases and the epoch tests overlap. The calibrated JSON gives wavelength in µm, flux in 10⁻¹⁸ W m⁻² nm⁻¹ on the spbin training scale, covariance before the floor, raw catalogue parallax and error in mas, hashes and versions. Gaia XP mean weights for individual visits are unknown here. The static spectra omit eclipse and lensing effects on that mean and unresolved broadband systematics.

[Model code](inventory.jsonl#L19) uses the local spbin 0.2.0 grid, propagated measurement covariance, shared model error and no free luminosity scale except the shape test. Use DR4 parallax 1.54391 mas for the single-star distance to match the tentative bias correction used in the original projected model. Raw DR4 at 1.48551 gives score 49.96. For DR3 use its catalogue value of 1.53484. Keep both projected distances fixed throughout. No parallax likelihood enters the score. The archived-light comparison reconstructs intrinsic absolute G and Ks from the prior fitted component magnitudes, distances and attenuation, retaining the original temperatures and fitting metallicities separately for C and A/B. It tests the old adopted luminosities directly. It does not impose a new mass-radius relation.

The physically linked fits use the bundled PARSEC tracks with ages 0.5–10 Gyr and metallicity −0.75 to +0.50, shared for A and B. Use ZGR23 foreground E and additional background E each in [0,0.035]. Approximate G extinction at 650 nm and TESS photon shares with the archived response on the XP grid. Search tolerances are 3% on radii and, when varied, masses, 100 K on bright-star temperatures, and 0.005 on the two light fractions. The two eclipse-matched variants further target the old diluted area ratio and scaled orbit size within 0.5% and C's G share within 0.001 using soft penalties. The 51.55 fit adds 10.11 in original search penalties and 0.10 from these tighter targets. These are chosen tolerances for locating similar examples, without independent measurements of the masses.

## Offline reproduction

The retrieval script skipped prior successful downloads. The analysis modules reproduced all JSON outputs byte for byte. The eclipse test used Python 3.14 with batman-package 2.5.2, setuptools 84.2.1, SciPy 1.18.1, Astropy 8.0.3, NumPy 2.5.5 and pyarrow 26.0.1.

Module records in execution order

[calibration](inventory.jsonl#L7) → [models](inventory.jsonl#L19) → [alternatives](inventory.jsonl#L3) → [bounds](inventory.jsonl#L5) → [chart](inventory.jsonl#L8) → [eclipses](inventory.jsonl#L16)

The preliminary [four-model replay](inventory.jsonl#L17) used the `--initial` option on the eclipse module. [Bounds code](inventory.jsonl#L5) · [Chart code](inventory.jsonl#L8).
