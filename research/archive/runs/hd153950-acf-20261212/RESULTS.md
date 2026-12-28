# HD 153950 — an orbit-blind check on the line profiles

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. Gaia DR4 5965406010180880640 = Rapeto = HIP 83547 = TIC 124165580. Reuse ledger HARPS and [joint fit](../hd153950-joint-20261212/RESULTS.md), all 110 ESO products by ID, BJD and SHA-256 from the [lines](../hd153950-lines-20261212/RESULTS.md) and [patterns](../hd153950-patterns-20261212/RESULTS.md) runs: 109 nights, no new data. [Winter](../hd153950-winter-20261212/RESULTS.md) replay, [transit](../hd153950-transit-20261212/RESULTS.md) search and prior line tests checked; no new period search.

Question and choices before fitting: unlike the four hand-made distortions, do the **dominant measured** changes in absorption-line shape explain the short shift? Adapt the [SCALPELS idea](https://github.com/j-faria/SCALPELS) to stacked individual lines, using cross-correlations of two line halves. Fix two modes per series; show zero, one and three as checks, no rank selection using RV. Keep the earlier phase and clean mask. Use the same setup, Earth, giant and quadrature controls as patterns. Delete time blocks split at >12 days with modes refitted. Inject translations, an asymmetric one-wing perturbation and a purely odd one to assess what this procedure can and cannot distinguish. Not a blind detection or independent confirmation. No outreach.

## Result

Extraction and fit (`check_153950_acf.py`) · [IDs, inputs and injections](inventory.jsonl#L2) · [estimates and block deletions](inventory.jsonl#L4). The common signed semi-amplitude changes by **+0.04 ± 0.16 m/s**. The principal variations in line shape do not explain away the signal. However, the procedure also passes injected false velocities almost unchanged. This is **not** a new argument against stellar activity.

| Series | Zero modes (m/s) | Two modes (m/s) | Blocks |
|---|---:|---:|---:|
| Early HARPS | 3.53 ± 0.95 | 3.53 ± 1.04 | 25 |
| ESPRESSO | 2.69 ± 0.57 | 2.67 ± 1.14 | 7 |
| Recent HARPS | 2.91 ± 1.14 | 3.09 ± 1.51 | 13 |
| Both newer series | 2.79 ± 0.64 | 2.85 ± 0.82 | 14 |
| All | 3.14 ± 0.56 | **3.18 ± 0.64** | 39 |

Use 970, 1,039 and 963 clean lines respectively. Interpolate each onto −6.4 to +6.4 km/s in 0.4 steps by cubic spline, using mean pixel step within each small window. Stack odd and even indices separately with the saved line weights. Remove a linear continuum using outer three bins each side. Symmetrize the cross-correlation of the two deficits to reduce photon self-noise. For each era obtain weighted left singular vectors after projecting out **only setup means**, without orbital rephasing or reference to the velocities. Add the first two as joint nuisance columns with the earlier controls. SNR weights and fixed templates as before.

Two modes cover >99.9% of squared weighted shape variation in each series and retain 98.3% of pooled signed-phase information relative to zero modes. Refit after dropping each time block, giving 2.89–3.44 m/s and the jackknife errors above (few independent blocks, not a significance calculation). Ranks 1 and 3 give 3.13 and 3.27 m/s. Dividing by the zero-lag value before extraction gives 3.26 ± 0.58 at rank 2.

## Sensitivity

Keep the same masks and velocity template but remeasure the profiles and modes for each change. Pooled rank-2 responses: signed ±3 m/s translations produce +3.004 and −3.004 m/s, a 3 m/s quadrature translation contributes 0.001, and +75 m/s gives +75.075. A Gaussian perturbation to only one wing at −2 km/s (σ 2 km/s, scaled by line depth) mimicking +3 m/s also gives +3.042. The antisymmetric pair gives +2.997. Both still pass at 15 m/s. A nuisance fit cannot in general separate effects with the same phase, and symmetric autocorrelations are weakly sensitive to antisymmetric changes. Inspect the shape channel itself before interpreting this as a veto.

For a fresh destination use check_153950_acf.py extract then report. Input FITS hashes, dates, source, and zero-mode recovery checked. Estimates from these spectra must not be added to earlier measurements as independent evidence.

### Direct shape test, specified after the correction check

The correction passed both injected distortions. On the [same saved profiles](inventory.jsonl#L2), can we see their fingerprints directly at the adopted velocity phase? Instead of trying to subtract nuisance modes, measure the vector of signed coefficients at all lags and compare against the **difference** between each 3 m/s imitation and a 3 m/s shift. Use an unwhitened inner product (lags are not independent). For context show raw and zero-lag-normalized results, with the original 12-day block jackknife and earlier controls. Use the same frozen response templates during deletion. Inspect sensitivity and held-template limitations before claiming an exclusion.

Direct calculation (`check_153950_acf_contrast.py`) · [lag contrast](inventory.jsonl#L3). For each series project each lag against the fixed velocity phase after nuisance regression, subtract the measured velocity coefficient times the lag response per unit injected translation, then combine the three series by dot product with the stacked response vector. Normalize so the 3 m/s imitation gives 3 by construction. The separately injected 15 m/s case recovers 15.01; negative translation leakage <0.001 m/s for the one-wing test.

- Raw cross-correlation gives **−0.17 ± 0.91 m/s** of the one-wing signature, versus about +3 needed. Early HARPS +0.08 ± 1.60, ESPRESSO +0.10 ± 1.84, recent HARPS −0.76 ± 1.03. This specific perturbation alone is a poor match. **The distinction comes largely from the change in overall line strength**: after normalizing away zero lag the error rises to 11.35 m/s.
- For an antisymmetric perturbation raw and normalized errors exceed 38 m/s. Autocorrelation has little leverage here. The actual stellar process might also mix changes of line strength, shape and velocity; this synthetic response is not a stellar-activity simulation. Do not combine with the patterns test as independent evidence. The 3.8-day candidate remains unconfirmed.
