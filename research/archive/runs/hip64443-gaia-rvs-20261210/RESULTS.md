# HIP 64443: a second spectrograph, but only one old and imprecise epoch

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **An independently acquired 1993 CfA Digital Speedometer spectrum is securely identified as the Gaia candidate HIP 64443.** It rules against some strongly split spectra at that date, but its single velocity is not precise enough to arbitrate a 61 m/s orbit and it cannot distinguish the closest blend that fits CORALIE. The [joint dark fit](../hip64443-joint-20261210/RESULTS.md) remains near 840 days and 3.14 Jupiter masses conditional on a dark companion. New precision data or a resolving observation are still needed. No confirmed new planet or outreach.

## Independent 1993 spectra and exact identities

The [CfA Optical/Infrared Science Archive](https://oirsa.cfa.harvard.edu/search/) returns two Reticon products in the expanded HIP 64443 cone; there is just one per sky component. The archive's [Digital Speedometer description](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/CB06243B5C821124E9F52A7B527A716F/S0252921100006199a.pdf/div-class-title-surveys-of-spectroscopic-binaries-at-the-center-for-astrophysics-div.pdf) identifies the approximately 45 Å Mg b order. Download the two products from the archive and check their size, FITS structure, header IDs, epoch-propagated coordinates, and published quality flags. The older `GAIANUM` on A is a SIMBAD-verified DR1 identifier for the separate wide star. The near-exact coordinate agreement reflects catalogue coordinates in the published FITS headers, not itself a measurement of historical pointing precision; the RFN, target strings and original pointing fields are distinct. The `VELOCITY` and `CZERR` values preserved below are the archive reductions, not retroactively estimated modern planet precision.

| Target | FITS object / exposure | UTC start | Archived velocity |
|---|---|---|---:|
| HIP 64443, candidate | H114692B / 120 s | 1993-06-06 04:19:17 | −3.221 ± 0.484 km/s |
| HIP 64444, separate wide binary | H114692A / 60 s | 1993-06-06 04:21:45 | +1.210 ± 0.480 km/s |

The same-night A−B difference is **+4.431 ± 0.682 km/s** assuming independent formal errors, much larger than the candidate's ~0.061 km/s semi-amplitude. The A point is not a second B epoch or a calibrator with known constant velocity. An arbitrary CfA velocity zero point absorbs the candidate's one epoch; an absolute comparison to modern velocities cannot remove unknown cross-instrument/template offsets. Extrapolating the nominal modern orbital waveforms puts B only ~+0.022 km/s from its offset and the viable 0.5 km/s-semi-amplitude blend at just ~0.24 km/s relative separation on this night; these values are illustrations, not well-constrained 1993 predictions. The underlying data start well after 1993 and the orbital period/phase errors accumulate. [SSA results](inventory.jsonl#L27) · [candidate FITS](inventory.jsonl#L1) · [wide FITS](inventory.jsonl#L3).

### What the spectral pixels can test

Use the Reticon candidate spectrum itself. Take six identity-checked C14 Mg b cutouts as *templates*, not further independent observations. Use barycentric air wavelengths for the templates, remove the CORALIE header velocity, and model the reticon spectral shift in topocentric air wavelengths. Continuum removal is local; line strength and systemic velocity are free in each fit. At the middle tested smoothing the Reticon model recovers template shifts of **14.50–15.00 km/s** in its observed frame (versus **15.50 km/s** from its published heliocentric velocity and correction); the spread and offset are still much larger than the planet signal and depend on wavelength resolution, template and band. No alternative absolute velocity is claimed. The residual RMS per oversampled pixel is 33–34% of its locally normalised continuum. Same-template two-profile injections preserve within-35-pixel residual dependence, using 240 signed replays per fixed case. Replays across templates reuse a single Reticon observation.

- **Half of the line absorption in each component, 0.5 km/s separation:** replay recovery is **5.0–5.4%** at a 5% null threshold. The 25%-line-light trial has similarly little sensitivity. This is compatible with effectively no power on the close-blend alternative.
- **Half-line-light pair, 12 km/s separation:** **240/240** injected signals recover with every template, while the actual residuals prefer one copy by **118–156** in approximate scaled chi-square. At **25%** of line absorption, this consistently strong result occurs at **16 km/s** (98–100% recovery). These limits apply to an instantaneous split and tested same-line patterns, not to an arbitrary-temperature or face-on pair.

For TIC 144820018 the same archive's .025-degree `SIZE` search returned zero spectra and OK, while the M67 field check returned 200 capped rows. This is one archive service only, not a proof of no spectra. Public Gaia RVS epoch and correctly named mean-product exact requests timed out for HIP 64443 and both test sources, including known Gaia-4; do not infer missing data. [Spectral replays and archive counts](inventory.jsonl#L30) · archive query (`query_planet_spectra_additional.py`) · replay (`check_hip64443_reticon.py`).

## Why the main blend alternative remains

The separate [CORALIE CCF test](../hip64443-blended-light-20261210/RESULTS.md) shows that near-equal broadband stars with identical spectral profiles cannot explain the measured 60 m/s line motion at a close split. A specially weighted blend with a much smaller separation fits the data almost as well as a translating single profile, and neither the Reticon spectrum nor the queried spatial archives measure the required contrast at that separation. Neither HIP 64443 nor the better *off-list* transit lead TIC 144820018 is confirmed.
