# TIC 441636652: Gaia DR4 centre of light during the two dips

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No unusual displacement.** The two Gaia scan directions constrain the sky plane, but two projections determine exactly two coordinates. There is no third in-eclipse visit to test repeatability. An eclipse close to the catalogue star or an unresolved stellar companion remains possible; this does not establish a planet.

## What is new

Question: do the two Gaia G fades predicted by the **final TESS-only** fit coincide with a motion of the astrometric photocentre, as expected for an offset eclipsing blend?

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia ID, aliases and both crossing IDs. [Stellar audit](../tic441636652-star-20261212/RESULTS.md): Gaia DR4 **1137605346288223104** (also the DR2/DR3 number), 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485, WISEA J081624.58+771229.1. The earlier epochs download there is RVS, not astrometry.

Reused the [G measurements](../gaia-ep-edge-gaia-20261212/RESULTS.md) and [updated replay](../gaia-ep-subthreshold-20261212/RESULTS.md) of those same crossings. The latter's [psf_host](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) uses TESS sectors 20, 26, 40, 47, 53, 73 and 74 (60 surveyed but not fitted); P = 3.97196271484 d, centre BTJD 2639.86295745, duration 3.55583 h. This supersedes the earlier G windows for this question. [Frozen inputs and hashes](inventory.jsonl#L7); no period or phase optimization. Gaia informed selection, and G and astrometry share the same detector passages, so this is not independent confirmation.

New data: [positive DR4 availability flag](inventory.jsonl#L5), [first DataLink timeout](inventory.jsonl#L4), then [successful exact-ID retry](inventory.jsonl#L3), 65,490 bytes. No bulk download. Of 106 field crossings, 94 passed the astrometric cuts (826 accepted AF CCD samples in 54 visits). Exact matches, both inside the flat part of the frozen fit:

| Transit ID | BTJD (G) | G loss (mmag) | Scan angle | AF accepted / strict |
|---|---:|---:|---:|---:|
| 45192728021705681 | 411.63412 | 17.47 | +55.14° | 9 / 8 |
| 51341184733294677 | 522.82056 | 18.10 | −52.92° | 9 / 6 |

Neither flagged as blended or multipeak. The scan axes differ by 71.94° (condition number 1.38); CCDs within one crossing do not supply independent sky directions.

## Held-out position test

Use the existing AF pipeline (`check_epoch_00976.py`): require ≥5 finite AGIS-accepted AF measurements, combine by inverse variance; strict mode adds CCD flag 0 or 8192, no multipeak or blended flag, and 3-MAD within-crossing clipping (778 samples left). Split visits at gaps over one day. Hold out both eclipse visits in full, fit 90 comparison crossings for position, proper motion, parallax and colour factor, with/without third and fifth scan-angle harmonics. Add 25, 55 or 100 µas in quadrature to crossing errors. Project the two held-out along-scan residuals onto east/north.

For comparison, hold out two non-eclipse visits at a time, keeping both real eclipse visits excluded. Match the acute angle within 15° and each sorted error within a factor 1.5. Select one closest pair per visit pair using only geometry and errors. Compare the residual norm after accounting for its covariance. The 444 matched pairs overlap; counts are descriptive, not false-alarm probabilities.

| 55 µas floor, harmonics | Along scan (mas) | East, north (mas) | Controls at least as large |
|---|---|---|---:|
| Accepted | +0.045, −0.006 | +0.032, +0.033 | 373/444 |
| Strict | +0.020, −0.114 | +0.081, −0.081 | 203/444 |

Across all 12 **shared-data** variants, outer shift estimates span 0.275–0.561 mas. For each, add the largest covariance-axis standard deviation times the greater of √5.99146 or the control 95th percentile to the fitted vector length. Include formal measurement and baseline prediction variance plus the visit-cluster covariance of the baseline fit. This is a conservative diagnostic, **not** a calibrated 95% exclusion.

Under linear flux weighting of both stars together, the displacement is −d/(1−d) times the eclipsed object's vector from the pre-dip photocentre. Using the measured fractional losses d = 0.01596 and 0.01654 gives outer offsets of **16.7–33.8 mas** from that centre. For a contaminant supplying 10% of baseline light, divide by 0.9: the largest corresponding pair separation is about **38 mas**. These scales do not cover window truncation, non-linear image fitting, light assigned separately, or uncertainty in matching the astrometric to photometric depth.

Code (`check_441636652_astrometry.py`) · [Fits, covariance and controls](inventory.jsonl#L8). Offline `audit` and `score` verified IDs and exact numerical replay. All variants agree with the existing joint fit (`check_troi_00976_astrometric_blend.py`) for the displacement vector and recover a synthetic (+24, −32) mas offset in the linear model. This checks the algebra only, not Gaia's image response.
