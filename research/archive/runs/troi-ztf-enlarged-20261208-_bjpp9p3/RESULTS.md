# Resolved ZTF checks of 81 Gaia transit candidates

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **TROI-00845 is the strongest additional transit lead from this pass, not a discovery.** TROI-01091 also has a repeating eclipse-like dip, but a separate public analysis reports a doubled-period binary interpretation which our own shape tests do not resolve. This run does not upgrade either to a planet. No outreach.

## What was measured

Queried public [ZTF light curves](https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html) in a 1.8-arcsec cone at each of 81 target positions from the [Gaia DR4 transit catalogue](https://arxiv.org/abs/2612.03385): 11 earlier TESS-screen targets (including the known Gaia-2 b control), plus 70 additional northerly candidates from the broader input catalogue. The latter either were not run through the TESS screen or did not pass it; they are not 70 new discoveries. TROI-00976 and the original small transit pilot are excluded. This is a brightness-, period-, and visibility-limited check, not an all-sky census.

After quality/coordinate/timestamp filters, a fixed Gaia-clock test could be performed on 67 targets (7 in the first group, 60 in the second). The rest lack enough quality or in-transit sampling, or in one case the archive query timed out. Gaia-2 b had too few qualifying ZTF points; it is not a failed planet recovery. Converted mid-exposure site times to BJD TDB, checked against each catalogue HJD, and kept one observation per exposure. Used per-object, per-season magnitude offsets and a night-cluster error. First scored the fixed Gaia timing. On the prior shortlist and selected second-group targets, allowed only alternate training seasons to refine timing narrowly, and scored the untouched alternate seasons at that fixed ephemeris. Reported “z” ratios are descriptive depth/error ratios, not blind-search false-alarm probabilities.

Among the 70 additional candidates, 00845, 00834 and 01067 achieved depth/error >=3 in both seasons groups with the unchanged Gaia clock. A weaker original 01070 signal also repeated after the training-only clock adjustment. To distinguish an eclipse from a planet we localised the [TESS difference images](https://mast.stsci.edu/tesscut/), checked alternate eclipse depths and used the available [Gaia single-line RV measurements](https://arxiv.org/abs/2612.04042). Those spectra are not independent of Gaia as a mission, though they are a different measurement from photometry.

## TROI-00845

Gaia DR4 **413428264820304896**, TIC **332154665**. The ground-based training refinement gives **3.94856197 d** and BTJD **2108.395417**. In the held-out ZTF seasons, 17 samples in 10 expected windows give **17.75 ± 4.45 mmag**. The full fixed-refined ZTF result is **20.59 ± 2.87 mmag**, approximately **1.88% ± 0.26%** in flux. Three TESS cutouts (S18/58/85) show loss of light nearest the target in all three (17 useable image events; aperture depth 5.0–6.2 ppt). The different depths should not be read as achromaticity or a single radius measurement: ZTF/TESS use different apertures, bandpasses and depth estimators.

Four resolved ZTF comparison stars show offsets 0.22–1.32 mmag at the predicted dips, versus at least 45–268 mmag needed across those stars to reproduce the target's ZTF depth under the optimistic assumption they contribute all their light. One additional faint Gaia neighbour at ~8″ is less than 1% of the target's G flux and was not in the bright-neighbour ZTF comparison. An unresolved system remains possible.

There are 57 accepted Gaia velocity rows, 46 visits under the baseline grouping rule, and median error about 15.7 km/s. The transit-locked circular coefficient is **+0.85 ± 3.13 km/s**. The circular nominal 3σ-like profile reaches ~105 Jupiter masses; eccentric/extra-noise variants are looser. These data do not determine the nature of the companion. The queried ESO, HIRES, NEID and HERMES services returned no matching spectra. No exact confirmed-planet/TOI row or ExoFOP file was returned. However, the same source already appears in a [public independent analysis](https://slopdealer.com/research/papers/as-046/) as a hot-Jupiter candidate. That designation is not treated as a measured planetary mass or as a discovery of ours.

## TROI-01091 and other triage decisions

- **01091 / TIC 462737661:** 2.89993273 d repeated in the held-out ZTF seasons (17.2 mmag, ~9.4 depth/error) and returned nearest-target TESS dip positions in all three checked sectors. Alternating-depth differences vary between instruments; 5.79987 d with separate eclipse profiles does not give a stable improvement across held-out TESS sectors and apertures. The above public analysis argues for a 5.7999-day eclipsing binary. Keep this identity disputed, not a clean planet candidate. The Gaia RVs do not recover orbital motion and cannot tell planetary from low brown-dwarf mass: the circular 3σ-like profile reaches ~24–28 Jupiter masses at P, ~40–46 at 2P, higher for eccentric orbits. This test assumes an edge-on single-lined host, and cannot exclude a blend or the public alternate eclipse interpretation.
- **00030:** short-period RV model beats constant in blocked velocity tests, but at ~17–20 km/s, not a plausible ordinary planet signature for a star.
- **00906 and 01211:** repeated photometric events, but the higher-amplitude Gaia RV explanations closer to twice the photometric period remain concerns (~7.5 and ~88 km/s in the robust free-phase fits). Neither is a secure orbit classification; the gain at twice the period is small against the noisy comparison. Do not rank as clean planet leads.
- **00834 and 01067:** ZTF signals survived the fixed timing split, but the checked TESS cutouts did not convincingly localise and reproduce an equivalent dip across sectors. Neither is ready for promotion.
- **01070:** 1.824293 d predicts withheld ZTF seasons and measured resolved neighbour depths are small, but one neighbour query failed, TESS difference centroids do not consistently select the target, and Gaia RVS has no valid velocities here. Keep secondary priority.

**Current outcome:** no independently verified new planet. TROI-00976 remains the most thoroughly vetted transit from our search; 00845 is independently recovered but has prior public candidate identification and a weak mass constraint. Keep the 01091 alternate binary model in the ledger.

[Fixed ephemeris screen: prior shortlist](inventory.jsonl#L398) · [70 additional targets](inventory.jsonl#L396) · [timing refinement](inventory.jsonl#L397) · [TESS/RV cross-checks](inventory.jsonl#L387) · [shortlist physical checks](inventory.jsonl#L395) · [01091 shape holdouts](inventory.jsonl#L306) · [resolved neighbours and RV mass ceilings](inventory.jsonl#L393).

The analysis used `screen_troi_ztf.py`, `vet_troi_ztf_alternates.py`, `check_troi_ztf_lead_mass.py`, and `check_troi_01091_doubled.py` on the archived input products. Use a fresh destination for any repeat that writes results.
