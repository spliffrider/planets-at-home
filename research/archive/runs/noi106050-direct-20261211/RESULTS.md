# TIC 297211249 / NOI-106050 — re-extracting the Doppler signal

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**The velocity variation is reproducible from the archived spectral flux, not only the K5 pipeline cross-correlation.** These are the same 12 HARPS exposures selected previously, not an independent campaign or a verified new planet.

## Flux-based check

Synthetic spectra retrieval (`query_noi106050_phoenix.py`) · reduction (`check_noi106050_direct.py`) · [numerics and hashes](inventory.jsonl#L5) · split-sample code (`check_noi106050_crossfit.py`) · [split results](inventory.jsonl#L4). See [identity, cuts and photometric clock](../gaia-eumemic-doppler-20261211/RESULTS.md) and [line-shape alternatives](../noi106050-host-20261211/RESULTS.md).

Rechecked object name, pointing, exposure, S/N, barycentric frame and air wavelength labels in the original [ESO HARPS](https://www.eso.org/sci/publications/announcements/sciann17609.html) spectral products. Primary files named ccf-N.tar are FITS tables with flux samples; no pipeline velocities are fitted here. Over 4300–6700 Å discard selected terrestrial and broad lines, nonfinite and low-flux stretches. Normalize 501 four-Å segments, replace 585 extreme outliers by cross-night medians. Error arrays are unusable; use robust within-window scatter for extraction and illustrative nightly weights 1 / [(90 m/s ÷ SNR)² + (10 m/s)²]. These are not formal pipeline uncertainties.

Use a solar-metallicity [PHOENIX](https://phoenix.astro.physik.uni-goettingen.de/) log g 4.5, 4600 K spectrum converted to air and smoothed by a Gaussian of sigma 2.2 km/s. Fit common alignment from flux alone. Project out local continuum, slope and empirical line depth; project differential spectra on the synthetic Doppler derivative, calibrating its response with the measured time-average derivative. Fixed negative sine at 4.54084925545 d, BJD TDB 2460787.94455, from Gaia and TESS. No velocity period search.

- **K = 29.40 m/s**, nominal fit error 6.88 m/s. All omissions 27.47–31.78 m/s. Conditional whole-night sign replay central 95% 22.88–35.92 m/s; this omits shared calibration errors, activity and candidate selection. Published pipeline reduction of the same spectra gives 34.27 ± 5.81 m/s. Pearson correlation of nightly velocities 0.900.
- Changing temperature to 4400/4800 K or width to 1.5/3.2 km/s yields 27.04–31.08 m/s. One-at-a-time controls for date, S/N, barycentric correction, programme or orbital cosine give 28.76–31.72 m/s. The ten nights from 105.20G9.001 alone give 30.06 m/s.
- Add a shifted minus unshifted empirical reference to the normalized segments before re-estimation. Input −35, +35, +70 m/s adds −35.31, +35.29, +70.59 m/s to recovered K. This checks local response, not the extraction of raw detector counts. A synthetic 50 m/s shift gives 49.36 m/s overall but 40.63–56.03 m/s across colour bins, a reminder not to overinterpret small differences.

## Freeze the spectral reference too

For each six-night chronological half separately build the wavelength cuts, rejection reference, alignment, spectral template, derivative calibration, segment weights and sinusoid on the other half. Predict the held-out velocity from that training fit; compare with the training weighted mean. No held-out velocity zero point refit. Earlier six to later six: RMS 25.51 → 9.14 m/s. Reverse: 19.15 → 14.12 m/s. Combined:

| Pixels | All-night K, m/s | Constant → predicted RMS, m/s | Improved nights |
|---|---:|---:|---:|
| All | 29.4 | 22.6 → 11.9 | 11/12 |
| 4300–5000 Å | 27.1 | 32.8 → 33.2 | 8/12 |
| 5000–5750 Å | 32.4 | 28.0 → 16.9 | 11/12 |
| 5750–6700 Å | 27.6 | 24.5 → 13.3 | 10/12 |
| Shallow | 29.8 | 28.0 → 20.9 | 9/12 |
| Deep | 29.3 | 22.4 → 13.0 | 10/12 |

Shallow/deep uses local synthetic minimum within 13 pixels around each pixel and a 35% depth cut. Overlapping information, not separate detections. Blue alone fails the RMS comparison. Replaying a known promising dataset is not a blind survey test.

## Priority and independent coverage

Queries (`query_noi106050_extra.py`). [ExoFOP](https://exofop.ipac.caltech.edu/tess/target.php?id=297211249) identifies 2MASS J14321971-1327015 and both Gaia aliases. [Snapshot](inventory.jsonl#L15) shows zero TOIs, CTOIs, planet parameters and spectroscopy uploads. [NASA PS query](inventory.jsonl#L6) found only the positive control WASP-166 b. [ESO spectral box](inventory.jsonl#L24) returned 13 HARPS products: the 12 used and one 102 s exposure, no second instrument. [NGTS source](inventory.jsonl#L13) and [footprint](inventory.jsonl#L10) queries returned no rows in these releases, not proof of no NGTS observations.

The signal is [already in Eumemic's list](https://github.com/eumemic/exoplanets/blob/main/candidates/ephemerides.csv). A separate public account of NGTS work also mentions NOI-106050. A [published NGTS discovery paper](https://academic.oup.com/mnras/article/518/4/4845/6815730) shares programme 105.20G9 and a similar observing interval but none of its four star IDs or coordinates is this star. Targeted searches under TIC, Gaia, 2MASS, UCAC4 and NOI names did not identify a confirmation. This cannot establish novelty. Activity, close blends and independent velocity replication remain open; no outreach.
