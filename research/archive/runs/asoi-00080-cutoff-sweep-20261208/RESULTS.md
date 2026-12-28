# Gaia-ASOI-00080 — six early-to-late orbit forecasts

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026 (CET). **The candidate's apparent curvature starts predicting later scans once the fit includes spring 2018, but the period is still not in the same class of stability as the confirmed control.** The most relevant difference is how much of a cycle was observed, not how many transit rows each target has. No outreach.

## Same test, two targets

For both Gaia-ASOI-00080 (Gaia DR4 515708925243187072) and Gaia-4 (1457486023639239296), make six fits to all usable along-scan transits strictly before a fixed half-year date; score on all transits after that date. Dates are in the archive's barycentric TCB timescale. No visit group straddles the chosen dates. The new fit uses the same weighted CCD aggregation and 25 µas floor as the [earlier holdout](../heart-holdout-20261207T213157Z/RESULTS.md). Position, proper motion, parallax and a colour term are fit in every model. Keplerian period, phase, eccentricity and sky projection are fitted anew from the training positions; the search is 20–5,000 days, with an eccentricity cap of 0.92. Neither the published orbit nor radial velocities are used for training or prediction. Additional models use acceleration or scan-angle harmonics; a separate period-floor check searches 200–5,000 days.

| Train before | 00080 train/test transits | 00080 period (d) | 00080 RMS: no orbit → orbit (µas) | Gaia-4 train/test transits | Gaia-4 period (d) | Gaia-4 RMS: no orbit → orbit (µas) |
|---|---:|---:|---:|---:|---:|---:|
| 2017-01-01 | 60 / 109 | 32.4 | 119.8 → 206.8 | 35 / 58 | 572.4 | 237.4 → 60.5 |
| 2017-07-01 | 95 / 74 | 32.4 | 194.5 → 184.0 | 45 / 48 | 577.2 | 246.4 → 37.8 |
| 2018-01-01 | 109 / 60 | 1,005 | 196.1 → 150.4 | 49 / 44 | 579.0 | 230.7 → 38.3 |
| 2018-07-01 | 130 / 39 | 1,363 | 147.9 → 45.6 | 68 / 25 | 572.2 | 124.4 → 35.6 |
| 2019-01-01 | 142 / 27 | 1,400 | 106.4 → 46.4 | 73 / 20 | 572.0 | 134.0 → 38.7 |
| 2019-07-01 | 156 / 13 | 1,377 | 92.9 → 58.5 | 85 / 8 | 578.4 | 154.8 → 37.5 |

Gaia-4 b was confirmed with [independent RVs](https://ntrs.nasa.gov/citations/20250005463); the [later joint epoch-astrometry/RV study](https://arxiv.org/abs/2611.15537) reports a period of 575.9 ± 0.9 d. Its stable recovery at 572–579 d is a positive control for this training-only search, not an exact reproduction of the published posterior. These are nested chronological cuts, not independent trials.

## Why 00080's forecast changes

- **It barely covers a cycle.** The full 00080 baseline spans 1,868 d, only 1.05 cycles of Gaia's published 1,778 d period; the early Jan 2017 training sample covers 0.43 of that period and the Jan 2018 sample 0.64. There is only one nominal catalogue periastron in the archive, in August 2017, between scans about 19 days before and 11 days after. The full Gaia-4 baseline spans 1,805 d or 3.10 of its catalogue cycles; even the first cutoff spans 1.15 cycles. The fitted photocentre semimajor axes are 93 vs 256 µas, with median effective transit uncertainties 41 and 37 µas, respectively. Gaia-4 is an easier control, not a matched detection threshold. [Gaia's explanation of partial arcs and acceleration](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4nss/sec_cu4nss_astrobin/ssec_cu4nss_astrobin_overview.html)
- **Different curves look equally good on the early data.** The first two 00080 fits choose a ~32.4 d period at the eccentricity cap; excluding periods below 200 d instead produces 813 and 999 days, also at the cap, and does not consistently improve the forecast. The short and long choices differ by only ~1–2 µas in training RMS. The Jan 2018 fit uses 1,005 d with eccentricity 0.89. By July 2018 it uses 1,363 d with eccentricity 0.47. All-data fits use ~1,496 d and e=0.51, not the training-only values or the catalogue orbit. These ranges are a sensitivity diagnostic, not statistical error bars.
- **Spring 2018 supplies real predictive leverage, not just a shorter test.** On the same final 13 scans (after July 2019), 00080's orbit forecast error goes from 217 µas with pre-Jan-2018 training to 64 µas with pre-Jul-2018 training. With a larger fixed test of 39 transits after July 2018, adding the four spring visits to the Jan training set changes orbit RMS from 175 to 46 µas. The fit reaches ~47 µas after the late-May visit; leaving out any one of the four spring visits still yields 46–63 µas (periods 1,281–1,357 d), better than the corresponding no-orbit fits. This is not a single visit carrying the entire result. Acceleration also benefits from those new data (70 µas at the July 2018 cutoff) but does not beat the orbit.
- **A predictive arc is not a precise calendar.** The last three cutoffs all favour an orbit near 1,363–1,400 d, each using data up to at most 94.7% of the nominal catalogue cycle, and testing shorter extrapolations. Adding the final scans changes the full fit to ~1,496 d. The archived 1,778 d solution differs in inputs/method. Earlier geometry and stellar-activity screens did not identify a simple contaminant, but these tests use the same Gaia astrometry and cannot establish a planet or a dependable observing phase. The further data needed are an independent measurement of the wobble's phase or more well-spaced astrometric epochs.

## Analysis record

Original analysis sequence · `check_forward_cutoffs.py` with this output directory and target 00080 or Gaia-4 separately. The optional bridge check for 00080 is enabled by --bridge-check. NumPy 2.5.4, SciPy 1.18.1, Astropy 8.0.2. The two archived Gaia epoch payloads were reused unchanged. The largest common-final-tail and all-later RMSEs refer to different test selections; both are retained, along with next-180-day metrics and model parameters.

[00080 fits](inventory.jsonl#L3) · [Gaia-4 fits](inventory.jsonl#L5) · [00080 per-transit forecast errors](inventory.jsonl#L2) · [Gaia-4 per-transit forecast errors](inventory.jsonl#L4) · [Four-visit diagnostic](inventory.jsonl#L1).
