# TIC 441636652 — is the primary clock accelerating?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No convincing change in eclipse times. The 80-year bound examples survive essentially untested by these timings.** Some shorter circular outer orbits would noticeably displace the observed eclipse profiles. The [Gaia astrometric test](../tic441636652-orbit-20261212/RESULTS.md) already had better sensitivity at most of those periods. Do not multiply the two tests' recovery fractions.

## What is new; what is shared

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by ID and alias. TIC 441636652 = Gaia DR4 **1137605346288223104** = 2MASS J08162455+7712290 ([identification](../tic441636652-star-20261212/RESULTS.md)). The [original fit and replay](../gaia-ep-subthreshold-20261212/RESULTS.md) and [parity test](../tic441636652-double-20261212/RESULTS.md) established a linear clock and compared odd/even eclipses. New question: after refitting period and epoch, would third-body light travel time be distinguishable from a constant clock? Keep the prior 3.97196-day circular PSF-host shape and both [radius-adjusted eccentric triple examples](../tic441636652-bound-20261212/RESULTS.md) fixed. Below, paired values are **270° / 225° inner ω**, not outer orientations.

Reused the same TGLC TESS sectors 20, 26, 40, 47 and TESSCut core sectors 53, 73, 74: 5, 6, 7, 5, 6, 6, 5 primary windows, respectively. PSF and aperture are two reductions of the same early sectors, not independent. Rechecked all 100 [Gaia G transit IDs](../gaia-ep-edge-gaia-20261212/RESULTS.md) against the replay and the [ZTF exposure list](../tic441636652-blend-20261212/RESULTS.md) against the cached retry. No new data, network requests or outreach. [Input hashes, shapes, TESS cycles](inventory.jsonl#L3) include inherited provenance files; the timing likelihood only uses TESS, ZTF and G brightnesses.

## TESS timing

Shift each cadence-integrated primary template on a 0.5-minute grid, remove per-event constant and slope, and sum robust loss within each sector. Report one time displacement per sector, using the larger of local curvature and leave-one-event jackknife errors. The two early sectors are particularly unstable (10–22 minute errors versus 4.5–6.5 minutes for the other five). Fit a straight line to the delays before testing curvature or sine/cosine terms.

Linear χ² = **3.68 / 4.18** for 5 nominal degrees of freedom. Adding ½at² gives **−0.99 ± 3.45 / −1.23 ± 3.08 minutes/year²**. The host gives −0.61 ± 2.68. Swapping the early PSF extraction for aperture changes these to −4.24 ± 3.00 / −4.20 ± 3.00 and −3.37 ± 3.02, respectively. Under the primary extraction, the largest sinusoidal improvement over ten periods is Δχ² = 2.58 / 2.85, versus 7.58 at the 95th percentile of 5,000 simulated independent Gaussian sector-noise scans. Seven sector times cannot calibrate a precise false-positive rate.

For circular outer orbits the maximum delay amplitude is the relative semimajor axis times the constant star's mass fraction divided by c. It is the **binary barycentre**, not the photocentre, that sets the delay. Draw 5,000 isotropic orientations and uniform phases per period. Recovery below means that the injected period itself beats the full scan threshold after epoch/period refit. This is a sensitivity illustration under the assumed sector errors, not an exclusion probability.

| Outer years | Edge-on amplitude (min) | Median TESS timing S/N | TESS recovery | Median actual all-flux cost increase |
|---:|---:|---:|---:|---:|
| 2 | 8.8 / 8.3 | 1.59 / 1.64 | 20 / 21% | 4.3 / 4.2 |
| 3 | 11.5 / 10.9 | 2.27 / 2.37 | 42 / 43% | 10.2 / 10.0 |
| 5 | 16.2 / 15.3 | 2.46 / 2.56 | 49 / 51% | 19.7 / 18.9 |
| 8 | 22.1 / 20.9 | 1.72 / 1.81 | 28 / 30% | 25.3 / 24.1 |
| 12 | 29.0 / 27.4 | 1.10 / 1.17 | 12 / 13% | 16.3 / 14.9 |
| 80 | 102.7 / 97.2 | 0.095 / 0.100 | 2.7 / 2.7% | 0.06 / 0.06 |

## Is there additional leverage from sparse data?

The final column uses **the same TESS fluxes**, not their timing summaries too. Add 196 / 197 ZTF g+r samples within 0.16 d of conjunction (mid-exposure BJD TDB, out-of-window object/season baselines and object scatter floors, fixed previous optical depth fractions). Add nine Gaia G samples there with 1.87 mmag noise, 40 s integration and the previous model G fractions. Only 45192728021705681 and 51341184733294677 fall in the clear fades. A flux is not a measured midpoint; include normal brightnesses near the edges too. Gaia influenced selection. The resulting BTJD range 145–3808 is not a decade of densely timed events.

For 300 circular orientations/phases compare shifted templates to actual brightnesses; numerically adjust epoch and slope for each delay pattern. Positive cost means a worse fit than a linear clock. This is robust loss, **not** Δχ²: fixed depths, correlated photometry, baseline uncertainties, approximate optimization and selection all limit the interpretation. The apparent 8- and 12-year leverage is particularly sensitive to Gaia: without it median cost penalties fall to 12.0 / 11.7 and 5.5 / 5.5. Some orientations remain competitive at every period. Adding free quadratic timing curvature to the combined linear model improves cost by just 0.60 / 0.79.

At 80 yr the maximum light-time curvature is only **0.63 / 0.60 min/year²**. Most of the apparent amplitude is absorbed by epoch and period. Even the optimistic median noise-weighted difference from a noiseless profile over all three surveys is only 0.36 / 0.37 after detrending. No planet confirmation or wide-triple rejection follows. We did not model eccentric outer orbits, dynamical timing terms, apsidal motion, or variable eclipse shapes.

Offline replay (`check_timing441636652.py`) · [Per-sector errors, sparse IDs, simulations](inventory.jsonl#L4) · [Observed flux penalties by period and data subset](inventory.jsonl#L2).
