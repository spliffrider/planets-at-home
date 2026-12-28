# TIC 441636652 — public SPHEREx timing coverage

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **Both proposed secondaries have footprint and timing matches.** The e = 0.75 example has just one sampled cycle; e = 0.65 has two. The TESS primary has four. No science frames, cutouts, spectra or pixel values were downloaded. This is coverage, not a measured eclipse or validation of a binary model.

## What is new

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia ID and [stellar aliases](../tic441636652-star-20261212/RESULTS.md): Gaia DR4 1137605346288223104, 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485 and WISEA J081624.58+771229.1. No previous SPHEREx frames or metadata found for this target. Reused the [Gaia position](../tic441636652-star-20261212/inventory.jsonl#L28), the [earlier SPHEREx archive and timing approach for a different star](../tic144820018-archives-ir-20261210/RESULTS.md), and the existing eclipse predictions. No archival refresh or remeasurement of the optical data.

Question: did public Level 2 images sample the fixed [PSF-host primary](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) or either [illustrative eccentric secondary](../tic441636652-motion-20261212/inventory.jsonl#L3)? [Inputs and hashes](inventory.jsonl#L5) were frozen before retrieval. Use the actual conjunction reference c + P × secondary_phase, not a measured primary midpoint; no extra primary offset. Full durations: 3.55583 h (PSF host), 1.51303 h (dr4-6, phase 0.1294893) and 1.97945 h (dr4-4, phase 0.1447748). No clock adjustment or duration tuning.

## Public metadata

[IRSA release notes](https://irsa.ipac.caltech.edu/spherex-archive-documentation/spherex-data-releases/) identify DR1 and QR3 as superseding the earlier reductions. Queried [IRSA SIA](https://irsa.ipac.caltech.edu/spherex-archive-documentation/spherex-data-access/) in a 5.4″ radius around the Gaia position propagated to 2026.0. Both returned OK, below the 1,400 row cap. [DR1](inventory.jsonl#L3): 267 detector images in 134 observation IDs, 2025-09-19 to 2026-03-29. [QR3](inventory.jsonl#L6): 148 in 75 IDs, 2026-09-18 to 2026-10-08. All 415 had the propagated target inside the public spherical footprint, unique observation ID / detector pairs and release dates no later than the query. These are date ranges of matches, not continuous coverage.

| Model | UTC date | Release | Cycle | Observation IDs | Detectors | Frames | Midpoint offset (h) |
|---|---|---|---:|---|---|---:|---|
| dr4-6 secondary | 2025-09-28 | DR1 | 329 | 2025W39_2A_0639_1–4 | 2, 5 | 8 | +0.378 to +0.486 |
| dr4-4 secondary | 2026-03-14 | DR1 | 371 | 2026W11_2A_0402_1–4 | 2, 5 | 8 | −0.695 to −0.588 |
| dr4-4 secondary | 2026-09-29 | QR3 | 421 | 2026W40_1A_0249_1–4 | 2, 5 | 8 | −0.266 to −0.159 |
| Primary | 2025-10-06 | DR1 | 331 | 2025W41_1A_0031_1–2 | 3, 6 | 4 | +1.254 to +1.289 |
| Primary | 2026-03-09 | DR1 | 370 | 2026W11_1A_0181_1–4 | 3, 6 | 8 | −0.753 to −0.645 |
| Primary | 2026-03-29 | DR1 | 375 | 2026W13_2A_0644_1 | 1, 4 | 2 | −0.041 |
| Primary | 2026-09-20 | QR3 | 419 | 2026W38_2A_0662_1–2 | 1, 4 then 1 | 3 | +0.563 to +0.599 |

Same-time detectors count as one exposure. Totals: 8 frames / 4 IDs / 1 cycle (dr4-6), 16 / 8 / 2 (dr4-4), 17 / 9 / 4 (primary). The two secondary samples do not overlap at the fixed clocks. Some misses come within 6–9 minutes of a model boundary; extrapolation and model uncertainty could alter membership.

Code (`check_441636652_infrared.py`) · [Per-frame URLs, times, footprint distances and near misses](inventory.jsonl#L2). Converted MJD UTC bounds to approximate BJD TDB − 2457000 using Earth's barycentric position, not a spacecraft ephemeris. Offline `score` replay and `verify` cross-check against the earlier Astropy convention agree within 0.001 s for midpoints. All matches lie fully within the nominal windows; no partial overlaps.

## What remains untested

The public metadata list access links, not validated target pixels. No check of file retrieval, detector quality, neighbours, actual wavelength, depth precision or suitable same-wavelength references. The QR3 primary 0662_2 lies only 26.7″ from the nominal frame edge. All secondary matches are at least 875″ inside, but four consecutive exposures in one cycle still do not test repeatability. If pixel work is warranted, the two dr4-4 visits offer the better repeatability test. No outreach.
