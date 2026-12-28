# TIC 441636652 — Gaia BP/RP eclipse spectra

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **Both Gaia eclipse spectra are available, but neither a single host nor either bound triple can be selected by their colours.** Two samples in the second BP observation are explicitly flagged. Their excess is large enough to matter to the sign of a raw colour difference; the published BP brightening is not persuasive evidence of a blue flash.

## Reuse and scope

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia DR2/3/4 **1137605346288223104**, 2MASS J08162455+7712290, [aliases](../tic441636652-star-20261212/RESULTS.md), products and transit IDs. The [photometry](../tic441636652-blend-20261212/RESULTS.md) and [IPD](../tic441636652-ipd-20261212/RESULTS.md) tests used the integrated colours and flags. The [bound-model test](../tic441636652-bound-20261212/RESULTS.md) compared ZTF bands. **New question:** do the individual BP/RP spectral samples resolve the colour discrepancy, or distinguish which star dimmed? Use the same [fixed crossings and TESS geometry](../tic441636652-astrometry-20261212/inventory.jsonl#L7); no period or phase optimization. XP and integrated BP/RP share photons. Other Gaia analyses share passages. These are not new events.

[ESA receipt](inventory.jsonl#L5) · [149,646-byte DR4 epoch archive](inventory.jsonl#L4) · [sample and control audit](inventory.jsonl#L2). One successful source-only EPOCH_SPECTRUM_XP request after a local DNS failure. No bulk shards, mean XP, or new crowding request. All 100 spectral transit IDs match the [previous 100 photometric records](../tic441636652-blend-20261212/inventory.jsonl#L7). [ESA data model](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_xp_epoch_spectrum.html) and [validation](https://gea.esac.esa.int/archive/documentation/GDR4/Catalogue_consolidation/chap_cu9val/sec_cu9val_xpspec/ssec_cu9val_xp_eps.html): these are **partially calibrated** fluxes, not physical spectra. Response, line shape and alignment can vary, and not all defects are flagged. No astrophysical line or calibrated colour identification from the raw arrays.

## The second blue spectrum

[Earlier method](../tic144820018-blend-retry-20261210/RESULTS.md) adapted to this target. Both crossings are in telescope 1, rows 2 and 3, 1D, ungated, CCD information flags 0 and processing flags 7168 for both BP and RP (normal corrections; no crowding bit). Each has 60 samples per band. Transit **45192728021705681** has no flagged samples. In **51341184733294677** the BP mask lists indices **33, 34**. Their sum is 490.2 electrons/s. No RP indices are flagged.

Compare each band on a common pseudo-wavelength axis, splitting samples by fractional overlap at midpoint edges. The flagged interval spans 34.149–36.117. Scaling clean spectra by their BP core (8–33) gives an expected median 212.7 electrons/s and [full control range 151.5–235.0](inventory.jsonl#L3). Replacing this interval at the median would make the raw BP sum **27.54 mmag fainter**. We do not know that the same fractional change applies to the published broadband calibration. Illustrating that assumption separately shows how little the colour sign means.

## Off-eclipse checks

Require matching processing flags and hardware class and reject every other masked spectrum. Of 75 qualifying records including the flagged event, 63 serve as controls after removing both entire event visits and ±0.12 d around any model primary or secondary, including half phase. There are 28 on the event telescope. The same-row subsets have just **5 and 1** usable baselines; the second is inadequate for a precise correction. Results below use the same-telescope median of paired colours. This differs from the earlier all-telescope per-band medians. Positive Δ(BP−RP) means more fading in blue. Units: mmag.

| Observable | First | Second | Mean | Central 95% of control means |
|---|---:|---:|---:|---:|
| Unflagged core ratio BP 8–33 / RP 8–52 | +15.47 | −16.09 | −0.31 | −38.62 to +117.08 |
| Calibrated pipeline colour | +17.15 | −27.86 | −5.35 | −13.17 to +15.82 |
| Pipeline with hypothetical raw-mask adjustment | +17.15 | −0.32 | +8.42 | −14.16 to +16.08 |

The last row is a stress test, **not corrected photometry**. Within-band core shape ratios also fall inside the replay ranges on average. Restricting to same-row medians gives +14.82, −8.20, +5.58 mmag respectively. Across 638 ordered same-telescope pairs of controls on different rows >1 d apart, withhold both visits (±1 d), reconstruct the same interval for the second member where applicable and compare mean differences. These pairs reuse data and do not provide 638 independent measurements.

## Can these tests see the predicted colour?

Use the [fixed bound examples](../tic441636652-bound-20261212/inventory.jsonl#L4) and their BP/RP host fractions. Convert each band's own barycentric TCB times to TDB; evaluate the earlier occultation model (`check_bound441_colours.py`) using its g and i limb-darkening laws as **proxies** for BP and RP. This predicts integrated colours, not the uncalibrated spectral shapes.

| Model | Host share BP / RP | First | Second | Mean | Mean range varying limb darkening |
|---|---|---:|---:|---:|---:|
| Single host | 1 / 1 | +0.43 | +1.45 | +0.94 | +0.12 to +1.78 |
| 270° bound | .185 / .224 | −2.38 | −1.72 | −2.05 | −2.83 to −1.27 |
| 225° bound | .356 / .374 | −0.32 | +0.60 | +0.14 | −0.70 to +0.99 |

Allow independent ±(.12, −.04) perturbations to the quadratic laws. Nominal pipeline errors alone imply 4.93 mmag on the two-event mean assuming independence and an exact baseline. Add the predicted 270° or 225° minus single colour difference to the control means: only **8.5% or 5.0%** fall outside the empirical 95% pipeline envelope, versus 5.0% unshifted. A +30 mmag positive control crosses in 99.4%. This measures sensitivity conditional on the controls, not posterior probabilities. The event outlier and the instrument response further limit interpretation. **No evidence here for an achromatic eclipse or for a specific host.**

Acquisition (`query_xpepoch441.py`) · offline analysis (`check_xpepoch441.py`). Replayed the archived colour results exactly. No outreach.
