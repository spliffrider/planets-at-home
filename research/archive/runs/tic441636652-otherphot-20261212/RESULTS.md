# TIC 441636652: independent primary dip in ASAS-SN

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **ASAS-SN g supports the predicted primary: 21.75 ± 6.37 mmag across 41 cycles.** Neither ASAS-SN nor WISE can settle the proposed shallow secondary eclipses. A large-aperture detection does not identify the eclipsed star, establish novelty or measure a mass.

## Scope and fixed prediction

Checked the project coverage, run log, targets, reports and inventories and newer live runs by TIC, coordinates, IDs and aliases. [Stellar audit](../tic441636652-star-20261212/RESULTS.md): Gaia DR2/3/4 **1137605346288223104**, 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485, WISEA J081624.58+771229.1. Earlier [published-variable checks](../tic441636652-priors-20261212/RESULTS.md) and [SuperWASP false-positive catalogue](../gaia-ep-subthreshold-20261212/inventory.jsonl#L427) did not test these surveys' original measurements.

New question: do independent archived exposures show the primary or one of the proposed secondaries? [Freeze file](inventory.jsonl#L6) recorded before requests. Reuse the [TESS-only PSF host fit](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) from sectors 20, 26, 40, 47, 53, 73 and 74: 3.97196271484 d, BJD TDB 2459639.86295745, duration 3.55583 h. Check half phase and the [two eccentric examples](../tic441636652-motion-20261212/RESULTS.md), each at its own period, conjunction and duration: dr4-6 (e=0.75, phase 0.12949, 1.51 h), dr4-4 (e=0.65, 0.14477, 1.98 h). No timing adjustment. [Previous optical colours](../tic441636652-blend-20261212/RESULTS.md) are context, not included in the estimates.

## ASAS-SN Sky Patrol V3

[Exact Gaia association](inventory.jsonl#L4): star **14663388**, AV3_081624.58+771229.0. [Aperture photometry](inventory.jsonl#L7) contains 6,619 distinct image IDs in g and V. [Difference plus reference](inventory.jsonl#L9) matches 6,063 by image ID, with JD and BJD agreeing within 0.00003 d. Reuse [release metadata](../tic144820018-skypatrol-v3-20261210/inventory.jsonl#L27), [flag definitions](../tic144820018-skypatrol-v3-20261210/inventory.jsonl#L25) and methods, not observations of that other star. [Sky Patrol V3](https://asassn-v3.ifa.hawaii.edu/docs/citation.html): Shappee et al. in prep., [Kochanek et al. 2017](https://doi.org/10.1088/1538-3873/aa80d9), [Shappee et al. 2014](https://doi.org/10.1088/0004-637X/788/1/48); serve IDs db0f41e10a70de2f and 323dcb2d955c0a18.

| Selection | Used | In primary / cycles | Primary (mmag) |
|---|---:|---:|---:|
| g, 2017 Nov–2026 Nov | 3,801 | 136 / 41 | +21.75 ± 6.37 |
| g, before 2022 | 1,533 | 40 / 13 | +18.88 ± 10.32 |
| g, 2022 onward | 2,268 | 96 / 28 | +24.15 ± 8.14 |
| g, difference + reference | 4,043 | 139 / 42 | +19.48 ± 6.38 |
| V, aperture | 1,174 | 37 / 13 | +13.43 ± 11.28 |

[Measurements and retained g exposure IDs](inventory.jsonl#L2). Fit fixed trapezoids (22% ingress and egress each), with field × camera × band × year offsets and a seeing term. Start from detections with magnitude error below 0.20, Q5 mask 1559, and ≥12 comparison points per block. Estimate the scatter floor outside all four windows; no residual cut within them. Use the larger of the formal and clustered error (whole JD nights here, visits for WISE). Positive means fading. These are conditional uncertainty scales, not discovery significances.

The g reductions share 3,714 retained exposures including 131 in primary. The subtraction product has stored flags only. None of 37 equal-width offset templates gave a larger dip after accounting for the primary in either reduction. These are dependent diagnostics, not false-alarm probabilities. The aperture depth is 19.13–20.58 mmag under alternative masks, 21.32 without seeing adjustment.

[Post-fit flux checks](inventory.jsonl#L3) include non-detections and use no residual clipping. Fractional g loss **19.58 ± 5.80 parts per thousand**, split by field 16.38 ± 9.46 and 21.86 ± 7.35. Leaving each sampled cycle out gives 18.39–20.72. No one cycle drives the result. The [resolved red neighbour](../tic441636652-ps1-20261212/RESULTS.md) is faint in g, but the ASAS-SN association is not a spatial localization.

## Secondary and infrared limitations

For aperture g, fitting each alternative along with the primary gives half-phase −4.33 ± 6.30 mmag, dr4-6 +7.45 ± 14.84 and dr4-4 −0.85 ± 9.07. The two eccentric predictions have nearby windows and are not independent. A 1–2 mmag dip is below useful sensitivity.

[AllWISE](inventory.jsonl#L12) and [NEOWISE](inventory.jsonl#L14) returned 86 and 452 rows within 3.5″. Reuse the existing quality and timing checks (`check_144820018_neowise.py`): filter on source position, band flags, profile quality and uncertainty, deduplicate timestamps, approximate BJD TDB from geocentric MJD UTC and allow a 20 mmag noise floor. Require six samples per visit including four outside all windows; fit separate visit offsets. The W1 fit uses 485 points across 23 visits, just 22 in primary (13 cycles), **+29.50 ± 15.64 mmag**. W2 +82.86 ± 46.94 drops to +22.30 ± 54.20 with strict cuts. In W1 the dr4-6 estimate changes from +64.48 ± 37.24 to −15.53 ± 38.51 mmag (six versus three samples). Neither band provides a robust eclipse measurement.

The [SuperWASP DR1 time-series query](inventory.jsonl#L16) returned [headers only](inventory.jsonl#L15) in a ±0.028° RA, ±0.006° Dec box ([NASA archive](https://exoplanetarchive.ipac.caltech.edu/docs/API_superwasptimeseries_columns.html), DOI 10.26133/NEA9). The [cached CHEOPS inventory](../gaia-cheops-overlap-20261211/RESULTS.md) has 5,641 distinct public observation IDs; nearest pointing 1.194° away. These are coverage checks, not photometric nulls.

Retrieval (`query_tic441636652_otherphot.py`) modes fetch, subtraction. Offline fixed-window analysis (`check_tic441636652_otherphot.py`) then controls (`check_tic441636652_otherphot_controls.py`) verify the stored results. No new observing requests, registration or outreach.
