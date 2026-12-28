# Gaia-ASOI-00080 — matched-amplitude shorter-orbit injection

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **A genuine long-period orbit can look shaky at these cutoffs. The specific pattern of shorter late fits is easier to recover from the 1,496-day refit geometry than from the published 1,778-day geometry. Neither test establishes a planet.**

This compares two fixed injected orbits at the same 93.00 µas photocentre semimajor axis: the published 1,778.09-day shape (e=0.63868), rescaled from 106.03 µas, and the 1,495.83-day all-data refit (e=0.51218), rescaled from 93.08 µas. Period, phase, eccentricity, and sky projection all come from the respective orbit; this is not a period-only perturbation. Both use the same 169 transits from 53 visits, measured Gaia TCB epochs and along-scan directions, and inverse-variance fitting weights with the existing 25 µas floor (40.7 µas median effective uncertainty). The refit shape is estimated from these same data, not independent evidence.

In each of 96 draws, one independently random sign per visit is applied to the observed post-orbit residuals. This preserves intra-visit residual structure but does not measure inter-visit covariance. Reconstructing the simulated data verified the added terms match exactly across the two 93 µas injections. Each draw is held fixed across the six dates. Each recovered orbit uses the same blind 20–5,000-day search, training strictly before the date with the later transits held out. The script re-recovered the original six real fit periods and forecast RMSs to within 0.01 day and 0.01 µas.

| Train before (TCB) | Real best fit (d) | 1,778 d injection median [16th–84th percentile] (d) | 1,496 d injection median [16th–84th percentile] (d) |
|---|---:|---:|---:|
| 2017-01-01 | 32 | 24 [21–34] | 24 [22–59] |
| 2017-07-01 | 32 | 26 [22–54] | 51 [23–84] |
| 2018-01-01 | 1,005 | 1,465 [717–5,000] | 1,312 [851–5,000] |
| 2018-07-01 | 1,363 | 1,836 [1,280–5,000] | 1,444 [1,215–4,243] |
| 2019-01-01 | 1,400 | 1,761 [1,515–2,506] | 1,493 [1,369–1,777] |
| 2019-07-01 | 1,377 | 1,731 [1,547–2,360] | 1,484 [1,388–1,672] |

These are distributions of best fits, not statistical error bars on the real period. 5,000 d is the search ceiling, not a measured period. The last three measured forecast errors are 45.6, 46.4 and 58.5 µas; the simulated medians are 66.3, 43.3 and 53.3 µas (1,778 d shape) and 67.6, 43.6 and 52.7 µas (1,496 d shape).

| Paired outcome | 1,778 d injection | 1,496 d injection |
|---|---:|---:|
| Both 2017 best fits below 200 d | 95/96 | 84/96 |
| Both early fits below 200 d and orbit beats ordinary astrometry at all three late dates | 89/96 | 78/96 |
| All three late periods below the same 1,422.47-day threshold | 1/96 | 12/96 |

The threshold is 80% of the *catalogue* period for **both** injections; the generic summary's `late_period_below_80pct_at_all_three` instead uses each injection's own true period. The threshold is descriptive, not a p-value. The full Gaia time span is 1,868 d; the first cutoff spans only 0.43 of the catalogue period and much of the injected slow motion at early epochs can be fitted away as ordinary proper motion. [Gaia DR4 documentation on partial orbital arcs and photocentre motion](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4nss/sec_cu4nss_astrobin/ssec_cu4nss_astrobin_overview.html). Keep 00080 on the watchlist, but don't schedule RVs using an unverified phase. These simulations include no companion-free scenario and cannot adjudicate planet versus a different cause of photocentre motion. No outreach.

[Trial summary](inventory.jsonl#L9) · [matched 93 µas catalogue injection](../asoi-00080-injection-93uas-20261208-aYzhBQ/RESULTS.md) · [real cutoff fits and Gaia-4 b control](../asoi-00080-cutoff-sweep-20261208/RESULTS.md).

The analysis used `inject_00080_orbit.py`, a new run directory, and `--mode visit-wild --trials 96 --workers 7 --seed 80081780 --truth-model full-refit --amplitude-uas 93`, then run `summarize_00080_injection.py` on that directory with `--visit-wild`. The paired fixed threshold is computed from matching trial IDs in the three late per-cutoff JSON files.
