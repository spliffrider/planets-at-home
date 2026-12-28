# HD 153950: the 3.8-day motion survives a line-by-line check

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **Serious lead; not confirmed or established as new.** HD 153950 (Rapeto), Gaia DR4 5965406010180880640, TIC 124165580. No outreach. The short signal is in optical Doppler data, not a Gaia astrometric detection.

## Which observations are shared?

The [host search](../gaia-harps-additional-20261211/RESULTS.md) and [joint fit and 21-night holdout](../hd153950-joint-20261212/RESULTS.md) used the same optical exposures, including the later HARPS order-CCF check. Here we remeasure shifts in the actual ESO barycentric 1D flux arrays. The new questions are whether the signal depends strongly on wavelength, line depth or shape, whether we could detect such dependence if present, and whether the same spectra have accompanying chromospheric modulation. **Zero additional observing nights**, not another blind test. The short period, phase and giant orbit shape come from the [stored training model](../hd153950-joint-20261212/inventory.jsonl#L182), not from a fresh search.

Acquisition and identity checks (`fetch_153950_lines.py`) · [first index](inventory.jsonl#L160) · [completed ESPRESSO index](inventory.jsonl#L130). Merge by tag; the 19 overlapping ESPRESSO records are duplicates. Earlier size-limit failures resolved. 110 distinct ESO products and SHA-256 values, 109 nights (two early HARPS exposures share one night). Per-night BJDs agree with the prior RV run within 0.000006 day. No NIRPS spectra used here.

## What moved?

Extraction (`check_153950_lines.py`) · paired fits (`check_153950_groups.py`) · [results and time series](inventory.jsonl#L220). Stellar lines picked on the median spectrum in 4000–6800 Å, without using orbital velocities. Reject major telluric bands, broad lines, gaps and invalid pixels. ESPRESSO uses FLUX_CAL for consistency across versions. Fit shifts against each instrument/era's own template by projecting out continuum, slope and depth changes. Fix line weights across visits. Coadd within nights by SNR², subtract available HARPS drift. Allow offsets per reduction version or setup and a free scale on the known giant's common orbit in each series. Fixed signed component at 3.800985 d. Adopt a weighting proxy of hypot(2.5,120/SNR) m/s. Uncertainties are delete-one-night jackknife estimates on fixed templates and fixed ephemeris, not detection significances.

| Series | Nights | Lines | Recovered giant scale | Short semi-amplitude (m/s) |
|---|---:|---:|---:|---:|
| HARPS early | 62 | 1,526 | 0.979 | 2.82 ± 0.68 |
| ESPRESSO | 26 | 1,583 | 1.002 | 2.72 ± 0.78 |
| HARPS recent | 21 | 1,534 | 1.003 | 3.03 ± 1.13 |
| Shared fit | 109 | — | separate | **2.84 ± 0.46** |

- Removing any one night gives 2.72–2.98 m/s. Removing groups separated by >12 days: 2.64–3.04 m/s (39 groups). Fitting an extra quadrature term gives −0.05 m/s perpendicular to the prediction. Separate VLT unit offsets: 2.83. Allowing velocity dependence on Earth's projected motion: 2.85. Equal weighting: 3.18. Adjust for simultaneous relative width, skew and depth projections: 2.88. Restrict to more symmetric high-wing profiles: 3.10 ± 0.52.
- Match shallow (<40%) and deep (>60%) lines by equalizing their total weights in corresponding 200 Å bins. Amplitudes 2.51 and 2.76 m/s. **Paired shallow minus deep −0.25 ± 1.05 m/s**. Limit to symmetric lines: −0.05 ± 1.53. Blue minus red split at 5300 Å, matched in 10% depth bins: −0.18 ± 1.03. Recent 47 nights alone: +1.09 ± 0.71; the newer red measurements remain weaker. No claim of exact equality.

## Test power against particular stellar imitations

Injection and comparison code (`check_153950_sensitivity.py`) · [comparisons](inventory.jsonl#L267) · [early HARPS](inventory.jsonl#L2) · [ESPRESSO](inventory.jsonl#L131) · [recent HARPS](inventory.jsonl#L221). Artificially translate each measured absorption profile in memory using a sinusoid at the adopted phase with a weighted mean semi-amplitude of 3 m/s. Rebuild the template, repeat the estimator and subtract the original results. Fixed masks, no simulated line shape changes. Uniform input gives 2.95–3.00 m/s; the differential estimator recovers 2.65–2.96 m/s for the strong depth pattern and 2.65–2.98 m/s for the solar proxy when fitting the full nuisance model.

Within each wavelength bin, project line velocity onto the depth function after removing its weighted bin mean. Scale the function to have weighted mean 1 across the spectrum. Subtract the same night's all-line velocity times the measured injection response ratio for each hypothesis. Test for residual motion along the candidate phase; the uncertainties below propagate correlated variations in the two velocities, not model or calibration uncertainty.

- The strong inverse-depth shape from [Cretignier et al., Eq. 1](https://arxiv.org/pdf/1912.05192#page=6), measured on selected lines of **α Cen B**, gives a residual of −3.16 ± 0.89 m/s if it alone drives HD 153950's wobble. A uniform translation instead leaves −0.45 ± 0.74 m/s in this contrast. ESPRESSO alone: −2.51 ± 0.84 vs +0.20 ± 0.30. This specific imitation is a poor match; it is **not** a calibrated HD 153950 activity model.
- A subtler proxy, proportional to the negative solar line shift in [Liebing et al., Eq. 1](https://arxiv.org/pdf/2108.03859#page=7), gives −2.14 ± 1.55 m/s, versus +0.67 ± 1.52 under uniform motion. That difference is not decisive. This extrapolates a static solar depth relation to time-variable shifts, not a physical spot simulation. Line blending, atmospheric residuals, different line populations, profile variability and approximately common stellar velocity shifts remain possible.

## Check the star's own spectrum

[Measurements](inventory.jsonl#L266) · activity code (`check_153950_indices.py`) · [tests](inventory.jsonl#L265) · sodium check (`check_153950_sodium.py`) · [sodium results](inventory.jsonl#L268). Relative flux ratios based on [ACTIN2 bandpasses](https://actin2.readthedocs.io/en/latest/getstarted.html): Ca II H&K, Hα 0.6/1.6 Å, Na I D, He I, Ca I control. Air wavelengths, line windows following earlier nightly pipeline velocities and repeated at fixed 33.15 km/s. Not calibrated S indices. Within each series compare setup and giant regressors with and without two sinusoidal coefficients at P and multiples 2–5. Nominal F tests assuming independent errors scaled inversely with SNR; equal-weight and Earth-motion alternatives included. Many exploratory tests, no survey-level significance.

- At P none of the 18 primary tests gives even a nominal p below 0.06. Allowing all six indices independent coefficients per series leaves **2.54 ± 0.51 m/s**, almost identical using fixed windows. Nondetection of activity is not proof of a planet.
- At **4P = 15.204 days** an apparent sodium signal in newer HARPS (nominal p = 0.00058) and ESPRESSO (0.027) warranted checks. Peak phases differ (0.17 vs 0.89). Both sodium cores vary in recent HARPS, but nearby sidebands at 5881 and 5905 Å reproduce the timing even without the cores (p = 0.0003, peak 0.16). Normalizing cores by these sidebands instead of the distant bands gives 0.16 and 0.19 on recent HARPS and ESPRESSO respectively. Separate season offsets in the original HARPS comparison raise p to 0.068. The test does not isolate a stellar rotation signal. The velocity masks exclude this sodium region throughout.

**Decision:** keep near the top of the list. Line groups support the reality of a measured common spectral shift; they do not prove an orbit. Do not combine these tests with the original velocity detections as if independent. Neighbouring cycle counts, shared stellar variability and the [180–365 day memory alternative](../hd153950-joint-20261212/inventory.jsonl#L95) are unresolved. The useful next evidence is a distinct observing season with a prediction fixed in advance, not another reduction of these nights.
