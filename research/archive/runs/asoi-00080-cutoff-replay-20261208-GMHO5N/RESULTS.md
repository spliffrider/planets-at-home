# Gaia-ASOI-00080: fresh fixed-orbit cutoff replay

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **A real 1,778-day orbit can reproduce the early instability. The observed preference for shorter periods at all three late cutoffs is less typical of that particular orbit.**

Inject the DR4 catalogue orbit (1,778.09 days, photocentre semimajor axis 106.03 µas, eccentricity 0.63868, original phase and sky projection) into the same 169 usable transit epochs and scan directions in 53 visits. Use the existing formal-error weights with a 25 µas floor (40.66 µas median effective uncertainty). Each of 96 new draws uses one independently randomized sign per visit on the real full-orbit-fit residuals. This preserves intra-visit residual structure but does not estimate systematics between visits. Use each realization across all six cutoffs. Fit ordinary astrometry plus a blind 20–5,000-day Keplerian using only the preceding scans; test on the later scans. The fit receives no injected ephemeris. Replayed observed fit periods and forecast RMS match the original cutoff sweep within 0.01 day and 0.01 µas.

| Train before (TCB) | Observed period (days) | Injected best-fit median [16th–84th percentile], days | Later forecast observed / simulated median (µas RMS) |
|---|---:|---:|---:|
| 2017-01-01 | 32.4 | 31 [22–40] | 206.8 / 161.9 |
| 2017-07-01 | 32.4 | 31 [22–51] | 184.0 / 208.7 |
| 2018-01-01 | 1,005 | 1,814 [1,120–5,000] | 150.4 / 143.9 |
| 2018-07-01 | 1,363 | 1,840 [1,247–5,000] | 45.6 / 73.0 |
| 2019-01-01 | 1,400 | 1,816 [1,523–2,415] | 46.4 / 45.3 |
| 2019-07-01 | 1,377 | 1,797 [1,546–2,201] | 58.5 / 53.7 |

Ranges are distributions of best fits, not uncertainty intervals on the real period; 5,000 days is the search ceiling. Both 2017 periods land below 200 days in **96/96** new draws; in **95/96** those early short fits are followed by better forecasts than ordinary astrometry at all three late cutoffs. **0/96** draws have all three late fits below 1,422.47 days, unlike the real data. The [previous independent seed under the same visit-sign model](../asoi-00080-injection-visit-wild-20261208-nICY1U/RESULTS.md) gives combined counts of 190/192, 187/192 and 0/192, respectively. Alternative Gaussian and empirical noise models give a few such late outcomes; zero in this model is not impossibility. Cutoffs are nested and the 80%-of-catalogue period threshold is descriptive, not a significance test.

The hidden orbit is largely absorbed by position, proper motion, parallax and the colour term in the two early fits: only 8.29 and 12.70 µas RMS remain before noise, versus 40.66 µas median effective uncertainty per transit. The earlier noiseless recovery yielded 1,772–1,778 days under these same splits. At a matched 93 µas wobble, the shorter [1,496-day refit geometry](../asoi-00080-injection-refit-20261208-LFgHCI/RESULTS.md) reproduced the real late-period pattern in 12/96 draws versus 1/96 for the published geometry. Because the shorter model was estimated from the same data, this is a sensitivity comparison, not external corroboration. Keep 00080 on the watchlist; these tests do not establish a planet or a reliable ephemeris. No outreach.

The analysis used `inject_00080_orbit.py` and a fresh output directory, `--mode visit-wild --trials 96 --workers 7 --seed 80081781`, then `summarize_00080_injection.py` with `--visit-wild`. [Trial summary](inventory.jsonl#L9) · [original chronological fits and Gaia-4 b control](../asoi-00080-cutoff-sweep-20261208/RESULTS.md).
