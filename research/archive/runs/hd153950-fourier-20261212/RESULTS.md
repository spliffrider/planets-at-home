# HD 153950 — do the Fourier phases follow the velocity?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. Gaia DR4 5965406010180880640 = Rapeto = HIP 83547 = TIC 124165580. No acquisition, outreach or publication. Checked the project COVERAGE, RUNS, targets and inventory, then newer live runs: [joint velocities](../hd153950-joint-20261212/RESULTS.md), [line windows](../hd153950-lines-20261212/RESULTS.md), [season replay](../hd153950-winter-20261212/RESULTS.md), [distortion projections](../hd153950-patterns-20261212/RESULTS.md), [autocorrelation](../hd153950-acf-20261212/RESULTS.md). Reuse those 110 products by SHA-256, observation ID and BJD, not another detection.

Question before measuring: the symmetric autocorrelation is insensitive to an antisymmetric distortion. Can the **phases** of two spatial harmonics in the clean absorption profiles distinguish true translations from such imitations? Adapt the idea of [Zhao et al., FIESTA II](https://arxiv.org/abs/2201.03780) to stacks of local flux windows, not the pipeline CCF. No period scan. Use the same signed short phase, template masks and 12-day blocks. Use the first two Fourier terms (the third is much weaker), calibrate with shifts in the actual spectra, and compare with antisymmetric perturbations including the earlier wing shapes. Check actual sensitivity before interpreting a null. This cannot rule out other sources of common velocity.


## Result: no clear disagreement, but two imitations survive

The first two harmonics give **3.21 ± 0.54** and **2.89 ± 1.18 m/s** (difference second minus first −0.32 ± 1.22). Removing the fitted linear slope from each stacked window gives **3.34 ± 0.64** and **2.97 ± 0.64 m/s**, paired difference **−0.37 ± 0.53 m/s**. The clean derivative estimator is 3.14 ± 0.56. These are **correlated** estimates conditional on period, phase and masks. The slope-removed difference is −0.87 ± 1.06, −0.08 ± 0.38, +0.28 ± 0.48 for earlier HARPS, ESPRESSO, recent HARPS respectively. No repeatable differential signal.

Use weighted sums of the original normalized windows on each instrument's native sample coordinate. This is not a common velocity grid across lines. Rotate each harmonic against its series template; calibrate the phase response to a +3 m/s sine translated onto the individual line grids before coaddition. While translation is therefore a built-in control, opposite shifts, quadrature and 60 m/s tests are not: differential leakage <0.002 m/s for −3 and quadrature, ≤0.076 at 60. Use the same setup, giant, Earth-motion and cosine terms and refit on deleting each of 39 time blocks (>12 d gaps). Slope-removed uncertainty is 0.52 or 0.76 with single-night or 30-day cuts.

| Antisymmetric imprint (offset, width km/s) | Raw difference for +3 imitation | Slope removed | Measured minus required difference if this alone drives the RV, slope removed |
|---|---:|---:|---:|
| 2, 2 | +3.55 | +1.01 | −1.43 ± 0.61 |
| 4, 2 | −0.47 | −0.48 | +0.12 ± 0.52 |
| 2, 3 | +0.52 | +0.06 | −0.44 ± 0.53 |
| 2, 4 | −3.29 | −0.59 | +0.24 ± 0.51 |

All values in m/s except shape labels. Mismatch refits the RV scale in each deletion. The narrow, inner imitation is a poor match (raw mismatch −4.04 ± 1.19); the broadest is sensitive to continuum choice. The middle two can imitate the full shift without a convincing discrepancy in either treatment. These examples are diagnostic distortions, not physical models of stellar surface activity. Do not assign new significance to the candidate.

Extraction (`check_153950_fourier.py`) · [phase velocities and calibration](inventory.jsonl#L3) · paired test (`check_153950_harmonics.py`) · [full results](inventory.jsonl#L2).
