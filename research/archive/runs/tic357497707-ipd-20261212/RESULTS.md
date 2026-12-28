# TIC 357497707 — off-eclipse Gaia image widths, 12 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No convincing scan-dependent broadening, static or evolving.** For the illustrated eclipsing pair supplying 25.50% of Gaia G, the test is sensitive to wide or rapidly changing configurations: the time-dependent statistic recovered at least 2,496 of 2,499 injections per sampled track at separations of 50–100 mas at J2017.5. At 20 mas a nearly stationary blend can still hide. These are conditional sensitivity checks, **not** confidence limits, completeness estimates or proof of a planet.

## Reuse and scope

Checked project COVERAGE, RUNS, targets, reports, inventories and new live runs by TIC, Gaia IDs, aliases, prior observation IDs and times. TIC 357497707 = DR2/3/4 1317934702171679616 = 2MASS J16260231+2933321 = UCAC4 598-055152 = APASS 47272474 = WISE J162602.30+293331.9 = SDSS DR9 1237662503760494604. The [in-dip astrometry](../tic357497707-astrometry-20261212/RESULTS.md) tested motion of the **centre** during the [three G fades](../gaia-ep-reserve-phot-20261212/RESULTS.md). New question: outside those visits, does a second light source broaden the image differently with scan angle and time? No additional centre, XP or velocity fits. All Gaia products of the same crossing share observations.

Reused the [118 astrometric crossings](../tic357497707-astrometry-20261212/inventory.jsonl#L2), [blend hypothesis](../tic357497707-blend-20261212/RESULTS.md) and [flex-projected-360 parameters](../tic357497707-blend-20261212/inventory.jsonl#L11). The latter uses earlier TESS sectors 24, 25, 51, 52, 78 and 79. Its label 360 denotes orbital orientation in the light-curve model, **not sky PA**. [Frozen inputs and hashes](inventory.jsonl#L6). New [Gaia DR4 EPOCH_IMAGE](https://gaia.aip.de/metadata/gaiadr4/epoch_image/) exact-ID [receipt](inventory.jsonl#L3), 153,296 bytes after DNS failure; [118/118 matching transit IDs](inventory.jsonl#L5). Used AF windows only, no vote from SM. Adapted the earlier [IPD](../tic441636652-ipd-20261212/RESULTS.md) and [image](../tic441636652-image-20261212/RESULTS.md) diagnostics, not that star's measurements.

Remove the full visits containing 69822381072770604, 94773727031242924 and 104083973299786485 including 69818288752588358. Group crossings at gaps >1 day, give each visit equal weight. No blend or multipeak flags among 118 crossings. [IPD proxy](inventory.jsonl#L8): 807 valid AF uncertainties across 94 off-event crossings, 48 visits. At least five ungated, AGIS-used CCDs with flag 0 or 8192 per crossing. Median formal along-scan error is not image width or fit goodness. Its two-angle log semi-amplitude is 0.57%, visit-sign tail 0.7145, with no predictive improvement.

## Width test

[Measured profiles](inventory.jsonl#L7): 714 accepted 18-sample AF2–9 windows across those 94 crossings, 2014.816–2020.003. Use the existing symmetric Gaussian plus wing fit with linear background. [Fitted core width squared and ±3-sample moment](inventory.jsonl#L16) versus cos 2θ and sin 2θ: sign tails 0.164–0.835 under two nuisance models, all chronological and alternating-visit gains negative.

For the motion test use the **observed** background-subtracted samples' central second moment tapered about the fitted centre by a Gaussian of σ=1.5 or 2.2 samples. Include time and time squared, across-scan rate and its square, subpixel phase, CCD, row and telescope. Compare simple terms with telescope-specific fits allowing categorical CCD/row effects and extra phase harmonics. After removing these nuisance terms, test the two scan harmonics alone or multiplied by 1, t and t² (t since J2017.5). The latter allows changing orientation and amplitude: unresolved broadening scales approximately with projected separation squared. Use the sum of squared orthonormal projections. Null diagnostic: 2,499 random sign flips of **whole visits** on nuisance-only residuals. Four variants give tails 0.110–0.827 for constant harmonics, 0.418–0.648 for evolving harmonics, not astrophysical false-alarm probabilities.

## Sensitivity

[14,161 tracks](inventory.jsonl#L17): initial separation r=0,5,10,15,20,25,30,35,40,50,60,75,100 mas; PA every 15°; differential proper motion 0,2.5,5,10,15,20,30 mas/year every 45°. Each row is [r, PA, motion, motion PA]. Include the signed differential parallax −1.14953 mas from distances 544.93 and 1458.65 pc, projected with the actual along-scan factor. Zero motion still includes parallax. Model the compact pair as one light source. For along-scan separation Δ replace the fitted profile by same-shape copies weighted 1−f and f, f=0.255006, displaced by −fΔ and (1−f)Δ. This conserves total model flux and photocentre; retain original residuals. Interpolate the width change every 2 mas at each window, hold calibration and weights fixed, add the projected response to the sign replays and compare with that statistic's own 95th percentile.

| r at J2017.5 | [Constant harmonics, zero motion](inventory.jsonl#L9), recovery range | [Evolving harmonics](inventory.jsonl#L10), worst across all motions |
|---:|---:|---:|
| 10 mas | 5–17% | 5% |
| 20 mas | 13–97% | 10% |
| 30 mas | 52–100% | 35% |
| 40 mas | 96–100% | 85% |
| 50 mas | 100% | 99.88% |
| 60–100 mas sampled | 100% | 100% |

Worst across initial positions and calibrations for the evolving statistic: 8% at 10 mas/year, 25% at 15, 66% at 20, 100% at 30. A fixed-angle statistic alone can miss motion. [Ten stress tracks](inventory.jsonl#L11), selected after inspecting the grid for low mean recovery at each tested radius and speed, repeat the single-star fits including centre and background. Static 20 mas at 210° gives 15–91%, 40 mas at 195° gives 97–100%; starting coincident at 10 mas/year toward 225° gives 9–56%. Failed selection on refit (0–18 of 714 per trial) contributes zero change.

All variants share data. No guarantee for other angles or paths, curved orbits, different colours, changes in assigned windows or Gaia deblending. The fitting basis can absorb signal. The empirical profiles are not calibrated single-star optics and could already include a blend. Do not combine these rates with eclipse-position or spectral diagnostics as independent probabilities.

Retrieval (`query_357_ipd.py`) · IPD and AF fits (`check_357_ipd.py`) · Width replays (`check_357_ipd_motion.py`) · Ranges (`check_357_ipd_ranges.py`) · Refits (`check_357_ipd_refit.py`).
