# Gaia-ASOI-00080 — injection and recovery at the six chronological cutoffs

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026, CET. **A real 1,778-day planet can look comparably unstable in this experiment.** The short-period fits in the first two cutoffs are common false recoveries of a genuine long-period injection. The real data's consistent preference for shorter periods in all three late fits is less typical of this exact injection. Neither observation verifies the planet nor rejects the hypothesis of a planet on a somewhat different orbit.

## What was injected

- One fixed sky orbit: Gaia DR4's published OrbitalAlternative period **1,778.09 d**, eccentricity **0.63868**, TCB periastron **34.6610 d after J2017.5**, and all four published Thiele–Innes coefficients. Photocentre semimajor axis **106.03 µas** from the coefficients. Do not mix this with the ~93 µas from our unconstrained refit.
- Exactly the **169 usable transits in 53 visits** from the [prior cutoff sweep](../asoi-00080-cutoff-sweep-20261208/RESULTS.md), with actual Gaia along-scan angles, formal errors propagated from individual CCDs, and parallax/colour factors. Orbit is projected at each weighted mean transit epoch and direction. Add standard astrometric terms, not the observed residuals at their original timestamps. Projection was independently checked against the earlier per-CCD catalogue model.
- **96 draws per noise model** with the same draw retained across all six cutoffs: independent Gaussian using each transit's formal error plus a 25 µas floor in quadrature; Gaussian with that same 25 µas term shared in the signed along-scan coordinate within a visit; and an empirical distribution formed by resampling the centred, unit-RMS standardized residuals from the full real orbit fit, without their original time order. The latter preserves the marginal distribution but not its temporal structure. The shared floor is a stress test, not a measured covariance. The independent model has ~41.49 µas RMS noise, close to the observed post-fit scatter of 41.57 µas (in-sample, not an independent calibration).
- Same broad 20–5,000 d training-only search, e≤0.92, same six dates and 25 µas weighting floor. No injected period, phase, eccentricity, RV prior or research cutoffs chosen from the simulated positions. The cached numerical solver reproduces the real-data fit and prediction errors at every earlier cutoff. All fits on the **noise-free** injection give 1,772–1,778 d; the first has a 2.85 µas forecast error, the others essentially zero. The same geometry can recover the orbit when the measurements are exact.

## Recovery

The ranges below are the central 68% of simulated **best-fit periods**, not credible intervals. Within 20% uses 1,422–2,134 days, a descriptive tolerance.

| Train before | Actual best period | Independent: median [16th–84th percentile], days | Within 20%, independent | Within 20%, visit-shared |
|---|---:|---:|---:|---:|
| 2017-01-01 | 32 d | 30 [22–91] | 2/96 | 0/96 |
| 2017-07-01 | 32 d | 33 [24–85] | 0/96 | 0/96 |
| 2018-01-01 | 1,005 d | 1,221 [71–4,424] | 19/96 | 3/96 |
| 2018-07-01 | 1,363 d | 2,182 [1,246–5,000] | 21/96 | 15/96 |
| 2019-01-01 | 1,400 d | 1,969 [1,442–4,972] | 40/96 | 38/96 |
| 2019-07-01 | 1,377 d | 1,743 [1,496–2,781] | 56/96 | 44/96 |

- In paired realizations, **82/96 independent, 79/96 visit-shared and 88/96 empirical** simulations choose periods below 200 d at **both** 2017 cutoffs. The pattern “both early fits go short, but the orbit outpredicts no orbit at all three late cutoffs” occurs in **75/96, 60/96, and 83/96**. A long-period injection can pass the second test without recovering the actual period well.
- All three observed late fits are below 80% of 1,778 d (about 1,422 d). All three go that low in **0/96, 5/96, and 3/96** of the respective simulations. They are overlapping cutoffs, so the counts are of full paired trajectories, not products of independent tail probabilities. This was an exploratory diagnostic, not a p-value. Zero draws is not zero probability.
- The observed July 2018 forecast (45.6 µas over all 39 later transits) is better than the median simulated forecast (73.1, 99.6, 76.3 µas). When scored on the same final 13 scans, it is much less exceptional. On all data, 79/96, 69/96, and 81/96 recovered the injection to within 20%; the real all-data fit is **1,496 d**, inside that tolerance. An in-sample fit is not a forecast.

The experiment is conditional on one catalogue phase, geometry and amplitude and three approximate noise models. It is not a planet-versus-no-planet comparison and does not model calibration systematics, colour changes or alternate astrophysical sources of orbital-looking motion. The example shows why early recovery instability should not, by itself, veto a long-period candidate. It does not establish that the real 00080 orbit has a 1,778-day period. See [Hobbs et al. for a broader Gaia epoch-astrometry injection methodology](https://arxiv.org/abs/2611.13770).

## Analysis record

In NumPy 2.5.4, SciPy 1.18.1, Astropy 8.0.2, run `inject_00080_orbit.py` with this run path, --trials 96 and --workers 7. Repeat with --mode empirical, then run `summarize_00080_injection.py` with this path and --empirical. Raw JSON per date preserves fit parameters, trial ID and prediction errors. [Combined summary](inventory.jsonl#L16). No outreach.
