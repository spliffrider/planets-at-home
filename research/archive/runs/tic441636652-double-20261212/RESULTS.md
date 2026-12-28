# TIC 441636652 — could the true orbital period be 7.943925 days?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **A circular faint pair of similar dwarfs is a poor match to the TESS eclipse shape, even though alternating depths alone allow twins.** This does not distinguish a planet from a small stellar companion or exclude other blends. No new observations, downloads or outreach.

## What changed

Checked the project COVERAGE/RUNS, targets, reports and inventories and newer live runs for TIC 441636652, Gaia DR3/DR4 1137605346288223104, 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485 and WISEA J081624.58+771229.1. Reused the [original TESS screen, ephemeris and parity fits](../gaia-ep-subthreshold-20261212/RESULTS.md), [stellar scale](../tic441636652-star-20261212/RESULTS.md), [ZTF colours and exposure IDs](../tic441636652-blend-20261212/RESULTS.md) and [57 RVS spectra via their existing moments](../tic441636652-motion-20261212/RESULTS.md). The earlier single-period velocity examples and the k=0.21 diluted fit did not require *two luminous stars eclipsing each other every half-orbit*. Here we test that alternative with the total light budget and orbital speed linked to the component masses and radii. All comparisons are retrospective.

The [earlier trapezoids](../gaia-ep-subthreshold-20261212/inventory.jsonl#L789) give odd minus even depths −0.24 ± 1.70 ppt early PSF, −3.01 ± 1.77 early aperture, −1.25 ± 1.25 late. Timing differences +3.8 ± 6.7, −17.1 ± 6.5 and −7.9 ± 4.5 minutes respectively. No consistent offset. The [updated ZTF replay](../gaia-ep-subthreshold-20261212/inventory.jsonl#L953) gives 16.90 ± 2.13 vs 17.88 ± 2.19 mmag. Both Gaia G dips are **odd** (cycles −561 and −533). Equal eclipses pass a parity test by construction. The old half-phase secondary search is at quadrature for this binary, not at either eclipse.

## Shape and light budget

Code (`check_double441.py`) · [all models, per-event differences, RVS grid and hashes](inventory.jsonl#L2) · [ground and deletion checks](inventory.jsonl#L3). Same 40 TESS events: 23 early TGLC PSF (20, 26, 40, 47) and 17 core TESSCut (53, 73, 74); 60 was unusable. Replace PSF with aperture only as a sensitivity check on the same images. No additional sectors. Preserve the earlier event selection, noise estimates, linear local baselines, seven-point exposure integration and robust score (twice soft-L1 cost at scale 2). The disk-annulus integration reproduces the [fixed-host model](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) score to <0.1. Lower is better; **differences are not probabilities or calibrated significances**.

Reuse the [cached mean dwarf sequence](../ross196-light-budget-20261208-CTe1L3/inventory.jsonl#L12) (Pecaut & Mamajek 2013, updated 2022) and [earlier TIC-8 colour conversion](../tic144820018-twin-colour-20261211/RESULTS.md), not the other stars' measurements. Compute a from total mass and 2 × 3.97196271484 d, then the blocked limb-darkened light of whichever star is behind. Use quadratic coefficients (0.30,0.25), spherical stars and no spots. Fit impact, centre adjustment and linear drift about BTJD 2639.86295745 (±18 min, ±13 min/100 apparent cycles); keep within-event speed at nominal period. The single-host reference has T14 3.56 h, geometric full-overlap interval 2.82 h, intrinsic width at half depth 3.05 h, robust cost 2965.45.

| Best example in each class | Pair T light | T14 h | Half-depth width h | Extra TESS cost |
|---|---:|---:|---:|---:|
| Same distance, K9V + K9V | 7.87% | 3.76 | 1.97 | +142.2 |
| Same distance, K8V + M0V | 8.59% | 3.65 | 1.93 | +166.9 |
| Free distance, G1V + G1V | 10% | 5.07 | 2.74 | +41.3 |
| Free distance, G0V + G2V | 10% | 5.06 | 2.73 | +39.4 |
| Equal disks, free density, uniform brightness | 50% | 4.74 | 2.82 | +34.2 |

- Same distance: parallax distance modulus 10.611, A_G=0.2126, illustrative A_T=0.72 A_G and **total** T=14.4351. Tested 16 identical pairs plus 28 near-pair/parity combinations supplying ≤50% of total T. The best K9 components are 0.59 solar masses and 0.608 solar radii each, density 2.63 solar. Even the central duration reaches only 4.17 h. They can roughly match contact duration but are too pointed, and dilution alone cannot flatten them.
- Free distance: 38 identical pairs F1V through M3.5V plus 70 combinations of neighbouring classes and parity, with shared flux scaling and the pair restricted to 0.5–10% of T. The best reaches that upper bound; both eclipses remain too rounded, with nominal depths 18.00 and 16.37 ppt. It loses on 29/40 events and both parities (+14.9 and +24.5). Dropping any one event without refitting leaves every faint model worse by ≥30.45. Using early aperture instead, best equal faint pair loses by 27.4. The equal-disk stress test unties density and light from the sequence, allows a/(R1+R2)=6–28 and up to 50% light; also tried (0.55,0.20) and nominal limb darkening. Best extra cost with aperture +21.2.
- Ground: transfer best PSF shapes and clocks to the same ZTF exposures. Allow a fresh amplitude in each band and object-by-year offsets, quadrature excess-scatter floor from points >0.17 d from eclipse, common 6σ baseline cut. For 1,158 g / 1,260 r / 254 i points, the G0+G2 case loses +2.55/+4.22/−0.74 in weighted squared residuals vs small disk. K9 twins: +2.84/+10.44/−1.10. Weak, not uniform across bands; these use the TESS shapes, not a passband-specific stellar atmosphere fit.

## What velocities can tell us

Reuse all 57 [identified spectra](../tic441636652-spectra-20261212/RESULTS.md), not the invalid visit velocities. New circular **double-period** fit: signed K from −80 to +80 km/s in 1 km/s steps, both signs because either eclipse may be primary, same nominal single-template nuisance fit as the motion study. Best +1 km/s gains only 0.083 score vs stationary; +60/−60 lose 30.0/60.7. This disfavors one *dominant* spectrum executing a large orbit. It does **not** test the two weak moving spectra directly. Each K9 component would move at ~56 km/s but contribute only ~4% T, and equal components have cancelling first moments. A stationary luminous third star is entirely compatible with this velocity check.

The grid is not exhaustive. No fit of eccentric double eclipses, evolved pairs, unusual surface brightnesses, mass transfer, absolute colours of the third light, system age, extra reddening, sector-specific contamination or correlated-noise likelihood. The [Gaia displacement](../tic441636652-astrometry-20261212/RESULTS.md) and [PS1](../tic441636652-ps1-20261212/RESULTS.md) checks still permit very close blends. No population odds or mass inference. The offline analysis used `check_double441.py` in `fit` and then `ground` mode. The `audit` mode verifies hashes and summarizes cached fits. Ground replay verified.
