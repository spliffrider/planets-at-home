# Expanded Gaia DR4 × TESS transit search

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **Gaia-TROI-00976 (TIC 467362681) is the highest-priority new lead in this search.** The 2.50156-day dip predicts later TESS observations and [reappears on the target in resolved ZTF photometry](../troi-00976-independent-20261208-q0hub_os/RESULTS.md). Its planetary mass is unverified. It is not the previously studied Gaia-ASOI-00976.

## Search and holdout

- Queried Gaia DR4 transit rows with no known-system label, G < 14.1, RUWE < 1.35, period 1.1–20 d, depth 2–25 mmag, and duration 0.045–0.26 d. The archive returned 195 exact-ID rows. Excluded the prior pilot sources and rejected comments; tested 84 new targets, round-robin across three magnitude ranges. All used a unique probable DR3 crossmatch within 2 arcsec. The array of 84 targets includes the uncovered/failed cases.
- 169 usable sector light curves for 70 targets (58 with multiple sectors), with identity from the FITS headers. Used [TGLC](https://archive.stsci.edu/hlsp/tglc) aperture and PSF light curves. Applied the [Gaia catalogue](https://arxiv.org/abs/2612.03385) timing in TDB, then evaluated independent alternate TESS sectors with orbit timing refined from the training sectors only. The period refinement is restricted to around the Gaia period (±0.4%); this is not a blind TESS discovery search. Seventeen targets passed the fixed Gaia timing screen; only TROI-00976 passed the stricter split-sector recovery criteria. The initial screen recovered known Gaia-2 b (TROI-00002 = TIC 147797743); TROI-01303 matches the already-listed TOI-6782.01. The recovery count is conditional on the cuts and sector coverage, not an occurrence-rate estimate.
- For TROI-00976, train S17/24, test S19/25; the 17 held-out events have median 10.78 ppt (aperture) and 9.92 ppt (PSF), with half-phase median −0.10 ppt. TESS timing used downstream: period 2.5015634371482176 d, BTJD(TDB) 1764.873433631984, fixed template duration 0.1659933 d. The refined period landed at the Gaia starting value; these digits are not a measured period precision.

## Target identification and limitations

Using [TESS pixel cutouts](https://mast.stsci.edu/tesscut/), the flux-loss centroid is 0.06, 0.35, 0.33, 0.28 pixels from the Gaia position in S24, 78, 79, 85 respectively. It is closer to the target than to any queried Gaia neighbour in all four sectors. There are 10, 6, 9 and 10 measurable pixel events, respectively (25 later events not used for timing training). Difference-image centroids have no predictive calibrated uncertainty here and cannot exclude an unresolved system.

A separate check of the Gaia G epoch data gives three transit-window measurements in three cycles at the TESS ephemeris, with median depth 11.99 ppt (94 usable Gaia measurements, out-of-window robust scatter 1.21 ppt). This reuses the Gaia discovery data, so it is a consistency check, not an independent detection.

TESS pixel profile fits are consistent with a ~4-hour near-central transit if the occulting body crosses the catalogue star. Aperture-based undiluted radius estimates are 1.19–1.36 Jupiter radii given the Gaia XP/FLAME radius 1.71 solar radii. These are model-based and sensitive to dilution, star radius, and aperture; diluted stellar-eclipse profiles are not ruled out. No robust alternating-eclipse or secondary signal emerged from the pixels. The screen does not use a secondary non-detection alone to decide a planet classification.

Gaia RVS has 44 extracted rows, with 17 valid single-line measurements/visit bins, median formal uncertainty ~8.65 km/s. The transit-phase circular fit gives signed amplitude −4.27 ± 3.40 km/s with the adopted sign convention; this is inconclusive, and not a detection of a negative or large velocity signal. The unconstrained two-phase-coefficient fit improves χ² by only 3.49. A circular edge-on 1 Jupiter-mass companion around the nominal 1.34-solar-mass star would produce ~0.123 km/s; existing Gaia velocities are far too noisy to test that. Other candidates including 00030, 01116, 01190 and 01211 show stellar-scale tentative RV coefficients or strong scatter and were not promoted.

## Evidence and reproduction

[Gaia query](inventory.jsonl#L259) · [TESS products and hashes](inventory.jsonl#L293) · [screening and holdout results](inventory.jsonl#L294) · [difference pixels](inventory.jsonl#L269) · [profile and secondary checks](inventory.jsonl#L295) · [Gaia RVS](inventory.jsonl#L270) · [NASA confirmed-cone result](inventory.jsonl#L275) · [TOI result](inventory.jsonl#L278).

Use the selection/download/analysis stages in `expand_troi_tess.py`, `vet_expanded_troi.py`, and `check_troi_00976.py`. The archived source IDs, query responses and processed data are part of the evidence. No outreach.
