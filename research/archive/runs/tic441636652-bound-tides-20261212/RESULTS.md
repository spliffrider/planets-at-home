# TIC 441636652: out-of-eclipse light in the bound alternatives

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 Dec 2026. Gaia DR4 1137605346288223104, 2MASS J08162455+7712290. Checked project coverage, targets, inventory and reports by ID and aliases plus newer live runs. Reuse earlier [TGLC 20,26,40,47 and TESSCut 53,73,74](../gaia-ep-subthreshold-20261212/RESULTS.md) and [two bound examples](../tic441636652-bound-20261212/RESULTS.md), no new observations. [Earlier light modulation](../tic441636652-physical-20261212/RESULTS.md) was for an undiluted host. New question: would the eccentric **diluted** bound pairs also betray themselves at closest approach? Freeze both examples, do not refit eccentricity. Mask both eclipse phases. Centre each cycle on periastron (not primary: in the 270° example the two are half a period apart), compare observed brightness with the predicted tide and beaming, test alternate extraction and trends. No new orbit search, outreach or confirmation.


## What survives

**The cooler 270° model is not tested sharply enough. The warmer 225° model is in mild tension with TESS, not ruled out.** Fit a multiplicative tide amplitude (1 predicted, 0 absent) after subtracting the reference beaming term. Negative coefficients are signed projections of noisy data, not a physical negative tide.

| Argument of periastron | Cycles | Tide peak-to-peak, ppm, before masking | Nominal | Quadratic trends | Uncalibrated PSF + pixels | Aperture + pixels |
|---|---:|---:|---:|---:|---:|---:|
| 270° | 43 | 139 | −0.18 ± 4.23 | +0.25 ± 4.06 | +0.73 ± 4.13 | −3.30 ± 4.62 |
| 225° | 39 | 555 | −2.53 ± 1.64 | −2.25 ± 1.63 | −1.63 ± 1.69 | −3.68 ± 1.57 |

For 225°, the nominal 2.15-error discrepancy varies from 1.59 to 2.55 deleting each sector in turn. The calibrated PSF alone gives −1.23 ± 2.90, later pixels alone −3.42 ± 1.97. Data extractions share observations. The nominal expected signal itself is only 0.61 of its estimated error. For 270° it is 0.24; closest approach occurs during the masked secondary. Injections of ±1 times the diluted tide in extracted flux give response 0.98–1.04 across cases and treatments; preservation of an increment is not detection of the original. This does not test upstream pipeline suppression.

Use the earlier equilibrium approximation for each star, weighting by TESS light fractions. The ratio of secondary to primary fractional tidal response assumes the same coefficient and scales as squared inverse mass ratio times cubed radius ratio. Beaming uses opposite velocities. Test removing beaming, weakening tides and including illustrative reflection from the secondary. ±1.70 d about periastron, exclude ±0.125 d around primary and ±0.086 d around secondary; integrate over cadence, fit local linear trends, take the larger of curvature error and whole-cycle jackknife. No detailed binary atmosphere, dynamical tide or population probability.

Analysis (`check_441636652_bound_tides.py`) · [fits](inventory.jsonl#L2) · injections (`check_441636652_bound_transfer.py`) · [responses](inventory.jsonl#L3). Both stages replayed offline.
