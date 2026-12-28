# HD 153950: no reliable TESS transit for the 3.8-day candidate

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **Retain as a Doppler lead only. Do not promote the tentative dip.** Gaia DR4 5965406010180880640 = HD 153950 = HIP 83547 = TIC 124165580. No confirmation, priority claim, outreach or publication.

## Reuse and the new test

[Earlier RV study and simple transit test](../hd153950-joint-20261212/RESULTS.md) · [line checks](../hd153950-lines-20261212/RESULTS.md). Same 109 optical nights and same TESS sectors **12, 66, 93 and 103** as before. The earlier analysis used one conjunction and period. Different cycle counts over the long gap between RV campaigns give substantially different transit times, especially in 2019. Here we test whether there is a repeating dip compatible with **any of four leading circular RV solutions**, how sensitive the result is to the reduction, and how often plausible synthetic transits would have been recognized. No additional sectors, spectroscopic measurements or independent observatories. Separate pipelines do not create new events.

[Plan, timestamps and input hashes](inventory.jsonl#L20) · search (`check_153950_transits.py`) · [output](inventory.jsonl#L26) · [old sector list](../hd153950-joint-20261212/inventory.jsonl#L194) · [previous RV fits](../hd153950-joint-20261212/inventory.jsonl#L41).

- Retain four best primary all-night cycle-count fits: 3.800960, 3.798691, 3.803218 and 3.805479 days. At each use an approximate circular timing covariance from the full local design matrix including the giant and offsets. For the leading mode the 1σ timing scale at BJD 2460498.714 is about 2.7 hours. The mask extends to three formal standard errors in the joint ellipse. Conditional, not a posterior on orbit or inclination. Frozen before this scan, but **not** before prior photometry inspection.
- 27,948 trials after deduplication at the phase grid resolution (640 bins/cycle). Within each sector use central mode period with accumulated phase offset at mid-sector, rather than neglecting drift over years. Test 0.080, 0.125 and 0.160 day boxes. Require >55% coverage in core and both 0.154 day adjacent comparison windows, with 0.026 day gaps. Interpolate the baseline from their means, cap extreme event depths at four robust scatter units, combine with empirical off-phase precision and ≥2 events in ≥3 sectors. Maximize the same statistic over 4,096 independent sector phase rolls; each roll preserves gaps and time structure within its sector with a common fractional shift for all modes. These are comparison scores, not Gaussian significances or planet probabilities.
- First reduction: SPOC 120 s PDCSAP in 12; 3.5 pixel radius TESSCut photometry in 66/93/103. Best P = 3.801018 d, conjunction BJD 2460498.973, duration 0.08 d. Score 4.03 vs 99th-percentile 4.11. **56/4,096** scrambled maxima at least that high. At the selected timing 20 of 21 measured windows dim; not 21 blind predictions. [Leave-one-sector-out replay](inventory.jsonl#L27) (code (`check_153950_dip_cv.py`)): three training splits select that timing, the split omitting 93 selects 3.805319 d. 18/2,048 scrambled trials match the summed held score. This overlapping retrospective statistic does not supersede the primary test.
- [RV refits](inventory.jsonl#L25) (code (`check_153950_dip_rv.py`)): with shared giant refit, imposing that timing costs Δχ² = 7.35 relative to the free local circular solution (about 6.23 hours later than its conjunction). Allowing eccentricity reduces the cost to 1.68 with e ≈ 0.14; this is not evidence for eccentricity. [Aperture and background checks](inventory.jsonl#L18) (code (`check_153950_dip.py`)): the median untrimmed individual depth is 54 ppm, mean 80 ppm with a local line fit and one 456 ppm excursion.

## Why this isn't transit evidence

[Alternative extraction](inventory.jsonl#L21) (code (`check_153950_dip_pointing.py`)) · [MAST product queries](inventory.jsonl#L5) · [corrected TESS-SPOC lookup](inventory.jsonl#L4) · retrieval (`fetch_153950_hlsp.py`) · [pipeline timing check](inventory.jsonl#L19) (code (`check_153950_hlsp.py`)).

Changing the background estimate in the cutouts and using simple aperture flux for 12 reduces 20/21 positive depths to 12/21. A positional regression gives 13/21. An illustrative limb-darkened transit fit to the original selected windows prefers a small planet on an off-centre chord, but the improvement all but disappears on the alternative light curves. No radius measurement. TGLC and QLP in sector 12 are lower cadence with different flags and only four usable windows; they do not give a consistent dip.

The largest change is in **sector 66**. Five [TESS-SPOC](https://archive.stsci.edu/hlsp/tess-spoc) simple-aperture depths average +211 ppm; pipeline-corrected average −4 ppm. Regress on common detector trends using **only 8,403 out-of-window cadences** out of 9,163, excluding ±0.15 d around each proposed transit before robust clipping. Four single-scale vectors leave +30 ppm, eight +31 ppm, multiscale/spike vectors −5 ppm. The largest event falls from +660 ppm to +122 or −57 ppm. Pointing coordinates and background alone do **not** solve it (+224 ppm mean). This implicates common instrumental variability, not necessarily a specific physical detector fault. Code (`check_153950_cbv.py`) · [vectors](inventory.jsonl#L7) · [results](inventory.jsonl#L6).

[Alternate timing search](inventory.jsonl#L3) (code (`check_153950_dip_alternates.py`)): retain sector 12, use corrected TESS-SPOC photometry in 66 and MIT Quick-Look Pipeline DET_FLUX in 93 and 103. [MAST's QLP notice](https://archive.stsci.edu/hlsp/qlp) warns of timestamp problems in 103. For the [direct MAST download](inventory.jsonl#L23) use the existing TESSCut TDB times, not QLP times. Verified 10,964 corresponding rows, identical cadence steps and gaps, and constant 4.13244 s offset to uncorrected spacecraft times; require both sets of quality flags clear. At the selected timing the sector means are now **+49, −4, +38, −11 ppm** and the score is **1.29**. Even optimizing anew, the best score is 3.39 at 3.803523 days, matched by 907/4,096 rolls. [Free-phase check](inventory.jsonl#L9) · [null](inventory.jsonl#L8) · code (`check_153950_free_phase.py`): widen to every phase at ±0.00036 day around each solution, in 0.00002 day steps. 261/1,024 rolls match the maximum, 3.89. This relaxes the timing constraint but is not a full eccentric transit search.

## How much could we miss?

Injection code (`check_153950_transit_power.py`) · [initial trials](inventory.jsonl#L17) · [alternate trials](inventory.jsonl#L2). [batman](https://arxiv.org/abs/1507.08285), 1.18 solar masses, 1.31 solar radii, quadratic limb darkening (0.30, 0.25), 5% light dilution outside sector 12. Draw 64 schedules per mode from the truncated local timing distribution with impact parameter uniform 0–0.9. Count recovery only if the global maximum beats 99% of scrambled maxima and correctly times at least three sectors within 0.04 day. Reuse the same 256 geometries across radii. Do not treat these as independent across radii.

| Injected radius (Earth) | Initial recovery / 256 | Alternate recovery / 256 |
|---|---:|---:|
| 1.20 | — | 244 |
| 1.35 | — | 252 |
| 1.50 | 243 | 256 |
| 1.72 | — | 256 |
| 2.00 | 256 | 256 |
| 2.50 | 256 | 256 |
| 3.00 | 256 | 232 |

For scale only, around eight Earth masses the [Zeng pure iron](https://lweb.cfa.harvard.edu/~lzeng/tables/massradiusFe.txt) and [Earth-like rocky](https://lweb.cfa.harvard.edu/~lzeng/tables/massradiusEarthlikeRocky.txt) models give radii around 1.38 and 1.74 Earth radii. No claim about actual composition. All 256 alternate 3-Earth-radius cases cleared the score threshold; 24 missed the timing tolerance. Clipped event scores can lose timing resolution at high depths.

These are injections into **already extracted** flux. Pipeline suppression upstream of extraction is not included. Selection, dilution uncertainty, grazing transits, eccentric timing, different durations and aliases outside the grid limit the inference. This argues against a readily visible, non-grazing circular transit in the tested range; it **does not disprove a non-transiting companion**. The test that matters next for this lead is genuinely different precision velocities well separated from the last season, not another reduction of these four sectors.
