# Gaia-TROI-00976: a predictive transit clock and a photometric mass check

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. Gaia DR4 source **2232761567990029312**, **TIC 467362681**. This is the transit candidate, not Gaia-ASOI-00976. The revised transit timing accurately predicts four held-out TESS sectors. The out-of-transit brightness modulation does not establish a planetary mass.

## Revised timing and external validation

Used all ten predicted archived [TESScut](https://mast.stsci.edu/tesscut/) sectors (17, 19, 24, 25, 52, 58, 59, 78, 79, and 85), six of which are new downloads. Reused the archived first-pass timing of 2.50156344 d at BTJD 1764.87343363 as the initial reference. Fit relative offsets against a fixed 0.166-day, exposure-averaged trapezoid, with local baseline and event resampling for uncertainty. Allowing independent times shows the apparent late depth loss was largely a timing-window effect. After shifting to the local centre, the target-centred 1.45-pixel aperture depths are ~8.6–10.9 ppt, rather than ~4–5 ppt in the final sectors.

Fit the correction using **only sectors 17, 19, 24, 25, 52, and 58**. With an added 4-minute floor per timing, the linear ephemeris is **P=2.50168230 d**, **T0=1764.861713 BTJD (BJD_TDB−2457000)**, with conditional period uncertainty ~0.70 s and epoch uncertainty ~2.86 min. The period is 10.27 s longer than the old clock. Training-only centre and period errors are conditional on the template, accurate timestamps and a linear clock, not a long-term guarantee.

| Held-out sector | Old clock error (min) | Revised clock residual (min) | Depth at the revised fixed timing (ppt) |
|---|---:|---:|---:|
| 59 | +64.8 | +2.4 | 8.89 |
| 78 | +93.6 | −4.2 | 8.86 |
| 79 | +97.2 | −2.3 | 9.93 |
| 85 | +111.6 | +1.3 | 10.82 |

RMS timing error falls from **93.4 to 2.8 minutes** across the four held-out sectors. These sector centres are on a 3.6-minute search grid (with separate bootstrap uncertainty); do not infer precision from individual decimal digits. The revised difference-image centroids are closest to the target in all **ten sectors** (0.036–0.247 pixels from its predicted location, 95 event maps in all). The centroids lack a calibrated error region and cannot resolve companions within the TESS PSF.

[ZTF](https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html) was not used to fit the revised timing. The new fixed window gives **13.88 ± 1.97 mmag** (~1.27% ± 0.18%) from 68 samples in 46 predicted transit windows, against 11.05 ± 2.17 mmag with the old window. This uses the same ZTF observations as the earlier report, not a fresh independent instrument. All six largest drops in the 94 accepted Gaia G samples fall in the revised windows, across five cycles (one pair in the same cycle); the old windows contained three. Gaia is validation of timing here, but its data generated the candidate, so do not treat it as a new independent discovery sample.

## Mass and eclipsing-binary checks

Masked around both conjunctions and fitted orbital harmonics at the revised clock with no period search. Used one-hour bins and separate offset/linear baselines across data gaps. Explored offsets-only and quadratic baselines, alternate apertures, and TGLC reductions as sensitivity checks; TGLC reductions reuse the same TESS images. The main error assessment resamples whole sectors and cross-checks with contiguous sub-sector blocks and sector omission. Positive amplitudes in the adopted `−cos(2φ)` column are the expected equilibrium-tide signal. The [Morris/Faigler–Mazeh model](https://doi.org/10.1051/0004-6361/201015550) uses the Gaia FLAME mass/radius (1.337 and 1.710 solar units). It assumes a circular edge-on orbit, the entire aperture light on the target, and a response coefficient of 1.3 for central figures (sensitivity 1.0–2.4). The Gaia stellar-parameter ranges are 1.204–1.412 solar masses and 1.564–1.832 solar radii.

| Extraction | Fitted tide (ppm) | Whole-sector 95% resampling range (ppm) |
|---|---:|---:|
| 1.45-pixel aperture | −92 | −388 to +238 |
| 2.1-pixel aperture | −117 | −425 to +275 |
| 2.8-pixel aperture | −165 | −615 to +363 |
| Flux-weighted aperture | −162 | −379 to +16 |

The estimates change with extraction and baseline. The negative values are opposite the equilibrium-tide signal and the tightest upper endpoint is not a robust mass limit. The older TGLC PSF subset in particular gives a negative harmonic inconsistent with the simple positive-tide model; it is not evidence that the mass is zero. At nominal coefficients, a 1, 13, 40 or 80 Jupiter-mass body would give **7, 96, 290 or 564 ppm**, respectively. Injected the tide and beaming together before aperture-light-curve detrending. An 80 Jupiter-mass injection adds 530–555 ppm to the measured tidal coefficient, with positive sector-resampled lower endpoints in three of four extractions; the widest aperture does not pass. All 13 and 40 Jupiter-mass injection intervals overlap zero. Thus a nearly undiluted stellar-mass companion on the nominal circular orbit is disfavoured in some extractions, but a brown dwarf or an unresolved/diluted binary is not ruled out. Eccentricity, host/dilution ambiguity, and systematic trends are outside the simple conversion.

Half an orbit later no deep secondary dip repeats (91 windows; weighted mean +57 ppm with sector interval −358 to +469 ppm). No early-selected secondary phase over 0.20–0.80 repeats convincingly in the later sectors. Odd/even differences have a small preferred sign in some extractions (~0.4–1.5 ppt in the full fits), but do not reach a stable contrast in the four untouched sectors, and revised-ephemeris ZTF even/odd depths (14.89 ± 2.64 vs 12.66 ± 3.04 mmag) do not corroborate that sign. This is a reason to keep the 5.00336-day eclipsing-binary alias under consideration, not a secure alternate orbit. No new planet claimed. No outreach.

## Reproducible evidence

[Timing fit and external checks](inventory.jsonl#L14) · [Per-sector depth and timing scans](inventory.jsonl#L23) · [Difference images](inventory.jsonl#L17) · [Orbital-harmonic fits and pixel-product hashes](inventory.jsonl#L15) · [Whole-sector resampling and raw-flux injections](inventory.jsonl#L20) · [Secondary search](inventory.jsonl#L18) · [Doubled-period parity holdout](inventory.jsonl#L22) · [Prior independent ZTF check](../troi-00976-independent-20261208-q0hub_os/RESULTS.md).

Original analysis sequence · `check_troi_00976_sector_depths.py`, then `check_troi_00976_ephemeris.py`. For the mass and secondary tests pass `--revised` to `check_troi_00976_phase_mass.py`, `check_troi_00976_phase_validation.py`, and `check_troi_00976_secondary.py`. Run `check_troi_00976_parity.py` with the same archived data. Use a fresh output directory with the required cutout copies; the writer will not overwrite earlier results.
