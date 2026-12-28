# Gaia-ASOI-00080 — fresh-seed injection and recovery

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026, CET. Same 169 Gaia transits in 53 visits; same published 1,778.09-day, 106.03 µas photocentre orbit (eccentricity 0.63868 and original sky projection and phase). The original run is documented [here](../asoi-00080-injection-20261208/RESULTS.md). This run uses seed `80081779`, adding 96 paired realizations to the original 96 (`80081778`) for each of three noise models. No observed displacement at its original time was used to generate the injection. The residual-resampling model reuses the marginal standardized residual distribution, not the original sequence. The exact same blind 20–5,000 day search was refitted before each cutoff and tested on later Gaia epochs. The real-data cutoff periods and errors match the previous analysis.

| Train before (TCB) | Actual period (days) | Fresh independent-noise median [16th–84th percentile] (days) | RMS of injected signal left after fitting ordinary motion on training data (µas) |
|---|---:|---:|---:|
| 2017-01-01 | 32.4 | 31 [22–70] | 8.3 |
| 2017-07-01 | 32.4 | 33 [22–89] | 12.7 |
| 2018-01-01 | 1,005 | 1,170 [68–3,523] | 25.1 |
| 2018-07-01 | 1,363 | 2,248 [1,263–5,000] | 50.7 |
| 2019-01-01 | 1,400 | 1,910 [1,422–4,756] | 59.6 |
| 2019-07-01 | 1,377 | 1,854 [1,480–3,000] | 63.5 |

The last column comes from fitting the usual position, proper motion, parallax and colour basis to the exact noiseless injection; the residual is the portion of the injected signal those terms cannot explain. Median effective noise is 40.7 µas per transit and model noise RMS is 41.5 µas. The noiseless search recovers 1,772–1,778 days at all six cutoffs. The best-fit period spread above is not a credible interval; some fits reached the 5,000-day search limit.

| Paired outcome | Independent Gaussian | Gaussian with shared visit floor | Shuffled empirical residual draws |
|---|---:|---:|---:|
| Both 2017 periods below 200 d, fresh batch | 84/96 | 85/96 | 84/96 |
| Both 2017 periods below 200 d, both batches | 166/192 | 164/192 | 172/192 |
| Both early periods below 200 d and orbit beats ordinary motion at every late cutoff, both batches | 155/192 | 127/192 | 163/192 |
| All three late periods below 80% of 1,778 d, fresh batch | 4/96 | 4/96 | 2/96 |
| All three late periods below 80% of 1,778 d, both batches | 4/192 | 9/192 | 5/192 |

Early instability is expected even with this exact planet-like signal. The real data's three late periods all lie below ~1,422 days, a less common joint outcome. This is conditional on the catalogue orbit, the adopted noise models and a descriptive threshold selected after seeing the data. The nested cutoffs are not independent; these fractions are not p-values or odds of a planet. The real full-data fit is ~1,496 days, closer to the catalogue period than the three late holdouts. These tests do not distinguish a planet from all other sources of photocentre motion and do not provide a reliable ephemeris. Keep 00080 on the watchlist. No outreach.

[Fresh per-cutoff statistics and trial-path counts](inventory.jsonl#L16). Reproduce with `inject_00080_orbit.py`, `--seed 80081779 --trials 96`, run again with `--mode empirical`, then `summarize_00080_injection.py` with `--empirical`. Use a new output directory; archived trial files are immutable.
