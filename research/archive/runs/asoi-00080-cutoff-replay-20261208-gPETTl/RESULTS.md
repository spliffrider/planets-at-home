# Gaia-ASOI-00080: fresh chronological injection/recovery

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. A real catalogue-shaped 1,778-day signal readily reproduces the unstable early periods. It seldom reproduces the consistently shorter late periods. Neither test establishes a new planet.

## Setup

Use the [same 169 along-scan transits across 53 Gaia visits and six time cutoffs](../asoi-00080-cutoff-sweep-20261208/RESULTS.md). Inject the 1,778.09-day catalogue orbit at the original times and scan angles, rescaled from 106.03 to 93.00 microarcseconds (µas) of photocentre semimajor axis to match the all-data refit's amplitude. Preserve catalogue phase, eccentricity and sky orientation. Add noise by randomly flipping the sign of the measured post-orbit residuals as a group within each visit, preserving their within-visit structure but not correlations between visits. Use the same noise realization across all six cutoffs. Fit all ordinary astrometric terms and blindly search 20–5,000 days anew on each pre-cutoff subset, then predict the reserved scans. Neither the injected period nor the later scans enter the fit. Compare the selected orbital prediction with ordinary astrometry alone. The solver reproduced the observed periods and prediction scatter to within 0.01 day and 0.01 µas.

## Results

The middle column contains medians, with the 16th–84th percentile range in brackets, from 96 fresh trials. These are ranges of simulation results, not error bars on the observed period. The last column is the RMS of the noiseless injected signal left after fitting ordinary motion on each training set, against 40.7 µas median effective uncertainty per transit.

| Train before (TCB) | Actual best fit (d) | Injected best fits (d) | Remaining signal (µas RMS) |
|---|---:|---:|---:|
| 2017-01-01 | 32.4 | 27 [22–39] | 7.28 |
| 2017-07-01 | 32.4 | 30 [22–51] | 11.14 |
| 2018-01-01 | 1,005 | 1,542 [654–5,000] | 21.99 |
| 2018-07-01 | 1,363 | 1,743 [1,218–5,000] | 44.45 |
| 2019-01-01 | 1,400 | 1,807 [1,497–2,628] | 52.30 |
| 2019-07-01 | 1,377 | 1,809 [1,524–2,260] | 55.69 |

Across this and the [earlier identically configured 96-trial run](../asoi-00080-injection-93uas-20261208-aYzhBQ/RESULTS.md), **191/192** chose periods below 200 days at both 2017 cutoffs. **183/192** did that *and* improved on ordinary-motion forecasts at all three late dates. But only **1/192** chose periods below 80% of 1,778.09 days (~1,422 days) at all three late dates, as the real data do. The real late RMS prediction errors (45.6, 46.4, 58.5 µas) are comparable to the fresh simulated medians (68.3, 45.5, 53.9 µas). The discrepancy is mainly in the period, not how well an orbit forecasts later positions. As another sensitivity test, the [1,496-day geometry fit to these same data](../asoi-00080-injection-refit-20261208-LFgHCI/RESULTS.md) gave three late periods below that *same* threshold in **12/96** trials versus **1/96** for the catalogue geometry with exactly the same noise draws. It changed phase, shape and orientation as well as period, so it is not an independent validation of a shorter orbit.

The full observed span is only 1.05 catalogue cycles; the first two training sets cover 0.43 and 0.51. Much of the visible slow motion can initially be absorbed into ordinary motion, consistent with the [Gaia DR4 documentation on partial orbital arcs](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4nss/sec_cu4nss_astrobin/ssec_cu4nss_astrobin_overview.html). The thresholds are descriptive, chosen with the observed pattern in view, and the cutoffs are nested. Trial fractions are neither p-values nor odds of a planet. Keep 00080 on the watchlist; don't plan RVs around the catalogue phase alone. No outreach.

Original analysis sequence · `inject_00080_orbit.py` with `--mode visit-wild --workers 7 --trials 96 --seed 80081781 --amplitude-uas 93`, followed by `summarize_00080_injection.py` with `--visit-wild`. [Fresh trial summary](inventory.jsonl#L9).
