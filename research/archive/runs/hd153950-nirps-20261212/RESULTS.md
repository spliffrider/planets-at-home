# HD 153950 — can direct infrared flux shifts test the optical signal?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **Better precision than the pipeline cross-correlation velocity, still inconclusive: +2.32 ± 4.29 m/s at the fixed 3.800985-day optical phase.** No new observations, confirmation or outreach. HD 153950 = Rapeto = HIP 83547 = TIC 124165580 = Gaia DR4 5965406010180880640.

## What changed

Checked the project coverage, runs, targets/HARPS, earlier reports and product inventories plus newer live results. The [survey](../gaia-harps-additional-20261211/RESULTS.md) and [joint run](../hd153950-joint-20261212/RESULTS.md) identified 15 public NIRPS HE nights. Earlier infrared comparisons used header velocities and [corrected CCF products](../hd153950-joint-20261212/inventory.jsonl#L120); the [line](../hd153950-lines-20261212/RESULTS.md), [Fourier](../hd153950-fourier-20261212/RESULTS.md) and [magnetic sensitivity](../hd153950-lande-20261212/RESULTS.md) tests were optical. Here we remeasure both the **infrared flux pixels** and **individual order CCF profiles** with time-independent wavelength weights. Can rejecting Earth-atmosphere features lower the 13.65 m/s scatter enough to test the [stored optical solution](../hd153950-joint-20261212/inventory.jsonl#L182)?

[Exact parents, raw IDs, timestamps, releases, CCF hashes, HARPS pairing and outputs](inventory.jsonl#L64) · [original public rows](../hd153950-joint-20261212/inventory.jsonl#L103). April 2024 to September 2025, BJD 2460419.69492–2460929.57009. **Fourteen** NIRPS times are within two minutes of HARPS; 2024-07-16 is the only IR-only night and was already in the earlier IR check. These reductions are shared data and retrospective. The optimistic phase error from CCF formal errors alone was 0.93 m/s or 1.44 with an added 2.5 m/s floor. This motivated testing the actual spectra; neither is an empirical uncertainty.

Bounded retrieval (`fetch_153950_nirps.py`) · [ESO product description](https://www.eso.org/rm/api/v1/public/releaseDescriptions/233#page=5). Only parent headers and corrected CCF FITS were cached. One initial 30 MB size-limited attempt was incomplete (47,111,040-byte parent); used a 160 kB column probe and matched byte ranges of the published S1D_FINAL_A products for wavelength and FLUX_TELL_EL, ERR_TELL_EL, QUAL_TELL_EL and ATM_TRANSM. 123,084,180 bytes in the 30 analysis ranges, about 153.25 MB total including probes. Each binary range has its own receipt and SHA-256, not a whole-file checksum. Verified object, raw identity, BJD, pipeline, common barycentric vacuum grid and cached CCF hashes. No other nights or proprietary data. Distinct offset per [ESO pipeline version](https://www.eso.org/rm/api/v1/public/releaseDescriptions/233#page=1): 10 × 3.2.6, 5 × 3.2.7. The April–July 2025 exposures here use 3.2.7.

## What was measurable

Offline extraction (`check_153950_nirps.py`) · response and frozen comparison (`check_153950_nirps_response.py`) · [calibrated results](inventory.jsonl#L63). Use non-overlapping 81-pixel blocks, excluding invalid, flagged or strongly varying pixels and neighbours. Primary: require transmission >98% and <102% on every visit; 55,334 samples in 905 blocks. Local normalization, shared smoothed template derivative, project out continuum, slope and depth, fixed median inverse-variance weights. Analogous extraction on 44 useful cached order CCFs also removes width changes. Inject the centred predicted giant velocity pattern by interpolation of the observed profiles, keep templates and masks fixed, divide shifts by its recovered/input ratio (1.0385 for the primary). Separate ±3 m/s injections then return 100.2% on this mask. This checks scale, not astrophysical sensitivity or time-dependent calibration.

For signed K, fix the giant to the optical two-signal solution and fit the short amplitude and offsets. Errors delete individual nights, using corrected CCF error and 2.5 m/s floor as relative weights. For the RMS columns instead compare the two **frozen optical predictions**, each with its own training giant parameters, fitting only offsets. Gain is weighted χ² reduction, descriptive because the errors are too small; unweighted RMS can improve despite negative gain.

| Same nights, different estimator | K (m/s) | Fitted giant scale if freed | Frozen RMS (m/s) | Gain |
|---|---:|---:|---:|---:|
| Corrected CCF header | +0.24 ± 6.25 | 1.165 | 13.66 → 13.57 | −7.93 |
| Corrected order profiles | +2.05 ± 5.26 | 1.076 | 9.89 → 9.73 | +0.91 |
| Direct, 98% | +2.32 ± 4.29 | 1.050 | 8.17 → 7.96 | −0.78 |
| Direct, 99.5% | +0.70 ± 4.73 | 1.048 | 10.98 → 10.87 | −6.63 |
| Direct, 90% | +3.46 ± 2.91 | 1.026 | 7.13 → 6.62 | +2.05 |

With one common offset the CCF header reproduces the earlier 13.65 m/s and −7.93. Freeing the giant scale leaves +1.44 m/s at 98%. Equal weights yield +3.63 ± 4.65; a nuisance slope against projected Earth velocity gives +0.12 ± 4.46. Shortward/longward of 1.4 μm: −0.31 ± 5.08 / +5.70 ± 5.60. The permissive 90% mask admits more potentially compromised pixels; its nominal improvement is weak and cannot be selected as independent support. These are telluric-corrected, **not sky-subtracted**, counts. Residual absorption, sky background, pipeline and wavelength offsets, correlated errors, and only 15 dates limit inference. The known giant is visible but neither an achromatic short signal nor its absence is established.
