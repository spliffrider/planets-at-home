# Gaia-ASOI-00080 — can non-orbital models reproduce the forecast improvement?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **None of the tested noise-only, acceleration, jerk, or scan-angle simulations matched the real data's late forecast advantage. A simulated 93 µas orbit did in 9/96 draws.** This strengthens the case for an orbit-like signal in the Gaia data, not for a planetary mass or a secure orbital timetable.

## The forecasts

Use the same 169 transits from 53 visits and the [previously fixed chronological cutoffs](../asoi-00080-cutoff-sweep-20261208/RESULTS.md). Fit before each date and score the later scans. All models include position, proper motion, parallax and chromatic calibration; additions are two quadratic terms (constant sky-plane acceleration), two cubic terms on top of acceleration (jerk), third- and fifth-harmonic functions of scan angle, or a blind single-Keplerian search from 20–5,000 days with e≤0.92. The scan-angle terms are the chosen harmonic stress test, not a reconstruction of actual light leakage. [Gaia's astrometric alternatives](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4nss/sec_cu4nss_astrobin/ssec_cu4nss_astrobin_models.html)

| Train before (TCB) | Test transits | Orbit RMS | Standard motion | Acceleration | Jerk | Scan-angle terms |
|---|---:|---:|---:|---:|---:|---:|
| 2018-07-01 | 39 | 45.6 | 147.9 | 70.3 | 566.3 | 145.1 |
| 2019-01-01 | 27 | 46.4 | 106.4 | 105.0 | 364.3 | 111.1 |
| 2019-07-01 | 13 | 58.5 | 92.9 | 103.9 | 178.4 | 92.2 |

Units µas. Jerk fits extrapolate poorly; their failure is not by itself evidence for an orbit. For a single descriptive comparison, take the best non-orbital RMS *at each date*, even if a different alternative wins at each date. Compare weighted RMSs pooled over the three dates, weighting by held-out transit count. The orbit scores **0.552 times** this most favourable non-orbital comparison (48.2 versus 87.2 µas, with the same test transits recurring across nested cutoffs).

## Matched simulations

For each alternative use its full-data fitted shape as the simulation mean. For the positive control use the [1,496-day, 93 µas refitted orbit](../asoi-00080-injection-refit-20261208-LFgHCI/RESULTS.md). Add the same 96 draws of visit-sign-flipped residuals from the real all-data orbital fit to each mean. This preserves intra-visit residual structure and holds the noise amplitude fixed across alternatives; it does not estimate long-term systematic covariance. Refit all five model types before each date. The training search sees none of the later measurements. The generators and descriptive score use knowledge from the real data, so this is not an independent experiment or a calibrated catalogue false-alarm probability.

| Simulated mean | Orbit beats all four alternatives at all three dates | Orbit-to-best-alternative score ≤ real 0.552 | Median score |
|---|---:|---:|---:|
| Standard motion | 0/96 | 0/96 | 1.14 |
| Constant acceleration | 1/96 | 0/96 | 2.56 |
| Acceleration with jerk | 2/96 | 0/96 | 2.44 |
| Scan-angle terms | 0/96 | 0/96 | 1.15 |
| Injected 1,496 d orbit | 54/96 | 9/96 | 0.72 |

The outcome separates these specified alternatives at this noise scale. Zero recoveries is not zero probability; unmodelled multi-visit calibration effects and more complex astrometric or stellar explanations remain possible. A genuine non-planetary Keplerian photocentre signal could also reproduce the predictions. Keep 00080 on the watchlist; an independent RV detection or additional independent astrometric phase coverage is still required. No outreach.

[Simulation and forecast summary](inventory.jsonl#L5) · [July 2018 trials](inventory.jsonl#L1) · [January 2019 trials](inventory.jsonl#L2) · [July 2019 trials](inventory.jsonl#L3). Reproduce with `check_00080_orbit_nulls.py` and a fresh destination. The source code checks the prior observed forecasts and the cached injected orbital fits against the same inputs.
