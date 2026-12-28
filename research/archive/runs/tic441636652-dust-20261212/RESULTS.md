# TIC 441636652 — is the low dust column credible?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **The single-star fit is closer to the independent infrared column and to the reddening inferred for other stars at a similar distance.** This makes the particular low-dust triples less natural, not impossible. The 3D reconstruction uses this target’s Gaia DR3 spectrum, and the independent infrared map includes dust behind it. No formal rejection, mass inference or additional transit evidence.

## New question and reused inputs

Checked project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia DR2/3/4 **1137605346288223104**, 2MASS J08162455+7712290 and [aliases](../tic441636652-star-20261212/RESULTS.md). [Older bound models](../tic441636652-bound-20261212/RESULTS.md) scaled the star’s own fitted extinction. The [mean XP fits](../tic441636652-meanxp-20261212/RESULTS.md) use the measured parallax and fit attenuation directly. New question: is that fitted attenuation consistent with the foreground along this direction? No fit repeated and no additional target spectrum requested.

[DR4 coordinates](../tic441636652-star-20261212/inventory.jsonl#L28): Galactic l=136.873245°, b=+31.068570°. Inverse parallax gives 1,324.8 pc (1,302–1,348 pc for ±1 formal error; no zero-point adjustment), or 684 pc above the Sun’s plane. [Computed comparisons, exact IDs, model references and hashes](inventory.jsonl#L5).

## Do not equate extinction scales

The model (`fit_441636652_meanxp.py`) uses the [spbin curve](https://github.com/jiadonglee/spbin/tree/ce08f605d1de841789b3d954049132b3f380cf87) with transmission exp(−E kλ). E denotes the [Zhang, Green & Rix 2023 scale](https://academic.oup.com/mnras/article/524/2/1855/7209172), **not** Johnson E(B−V) in magnitudes. Interpolating the same cached table gives k550=2.67925 and monochromatic A550 = (2.5/ln 10) k550 E = 2.90896 E mag.

| DR4 model | Fitted E | A550 (mag) |
|---|---:|---:|
| [Single](../tic441636652-meanxp-20261212/inventory.jsonl#L32) | 0.03220 | 0.09366 |
| [Joint 270°](../tic441636652-meanxp-20261212/inventory.jsonl#L9) | 0.01426 | 0.04148 |
| Joint 225° | 0.01458 | 0.04242 |

[IRSA sightline result](inventory.jsonl#L50) · [service](https://irsa.ipac.caltech.edu/applications/DUST/). The independent infrared-emission estimate for the reference pixel is E(B−V)=0.0319 mag after Schlafly & Finkbeiner recalibration; the original SFD value is 0.0370 mag. These share the same dust map. For illustrative R_V=3.1 the recalibrated **total** column gives A_V≈0.099 mag. Approximating broadband V by A550 only for scale gives E≈0.034. Neither a measurement at the star nor a lower bound. The spatial scatter reported by IRSA is not the uncertainty on this comparison. Dust beyond the target, map zero points, angular resolution and extinction law matter.

## Distance check with and without the target

[Published catalogue, v1.0.2](https://zenodo.org/records/10658339) · [Edenhofer et al., Appendices D–E](https://arxiv.org/abs/2308.01295). The star lies beyond the main 1.25 kpc map. Use the auxiliary 2 kpc **stellar prediction table**, not the 3D voxel cube. FITS headers, small index probes and [one narrow catalogue slice](inventory.jsonl#L11) total 178,560 bytes. Verified the target ID and position (0.009″), grouped by Galactic nested HEALPix NSIDE 256, pixel 79586, bracketing both cell edges. Treated catalogue coordinates as radians and parallaxes as arcsec, consistent with the exact source position and parallax. Use reciprocal parallaxes for approximate sorting only.

- **Other stars’ own estimates:** of 57 stars in this cell, 14 excluding the target are between 1,200 and 1,450 pc. Their direct ZGR23 extinction estimates have median **0.0475**, 16th–84th percentile **0.0405–0.0558**, range 0.0193–0.0830. Widening to 1,000–1,600 pc gives 24 others and median 0.0473. These use other stars’ measurements, not the target’s XP flux. Shared calibration, positive extinction prior, selection, parallax uncertainty and differential dust prevent using that scatter as a precision prior.
- **Coupled 3D predictions:** the 14 have median 0.0450. Two other stars at 1,319.7 and 1,342.0 pc, 437″ and 150″ away, have predictions 0.04508 and 0.04527. Linear interpolation illustrates a local scale ~0.045 at 1,325 pc, **not** a new exact-distance map evaluation. The predictions are spatially coupled and include the target in the inference; deleting its row is not a leave-one-star-out reconstruction.
- **Target itself:** ZGR23 reports E=0.06018 with quoted uncertainty 0.01149. At its own 0.78136 mas (~1,280 pc), the map’s prediction is 0.04471 with 12-sample standard deviation 0.00160. The separate 0.01233 field is a predicted measurement uncertainty. Neither describes all map systematics. Reusing the target’s DR3 information makes these unsuitable as independent constraints on its XP fit.

The 3D prediction even exceeds the approximate full-column infrared conversion. Treat that mismatch as a warning about low-extinction scales, not as evidence for negative dust or a precise preference. Compare fits under explicit dust assumptions instead of multiplying these shared estimates.

Public requests (`query_dust441.py`) · range extraction (`query_dust441_slice.py`) · offline calculation (`check_dust441.py`). [Bayestar19 HTTPS](inventory.jsonl#L3) and [documented HTTP endpoint](inventory.jsonl#L2) timed out; [STILISM](inventory.jsonl#L53) did not resolve. No results inferred from failures. No large maps or emails.
