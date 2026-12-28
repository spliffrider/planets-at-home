# Gaia-ASOI-00080: does an injected planet look this shaky?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Yes at the early cutoffs. The consistently short late fits are less typical of an injected 1,778-day orbit, even with a smaller wobble.** Keep 00080 on the watchlist; neither the planet nor its period is confirmed. No outreach.

We injected the published **1,778.09-day**, **106.03 µas** photocentre orbit, and repeated the same experiment at **93.00 µas** (rounded from 93.08 µas in our all-data refit). The smaller injection only rescales the four Thiele–Innes coefficients. The period, eccentricity, phase and sky projection are otherwise the catalogue orbit, not the unconstrained refit. Both runs use the same 169 transits in 53 Gaia visits, measured scan angles, weights (median effective error 40.7 µas), and same six chronological cutoffs. They refit a blind 20–5,000-day Keplerian search and ordinary astrometry before each date and score only the later measurements. The solver reproduced the observed periods and RMS at all six cutoffs to within 0.01 day and 0.01 µas.

Noise is from the observed post-orbit residuals with one random sign per visit, keeping the relative signs and magnitudes of residuals within a visit. Both amplitudes use the **same 96 noise realizations**, verified by subtracting the noiseless signal for each amplitude. This preserves intra-visit structure but not systematics that persist across visits; it is not an independently measured covariance. With the ordinary astrometric terms fitted out, only 8.29 and 12.70 µas RMS of the larger injected signal remains in the first two training sets, or 7.28 and 11.14 µas at the smaller amplitude. With no noise at 106 µas, the same search instead recovers 1,772–1,778 days at all six cutoffs.

| Train before (TCB) | Actual best fit (days) | 106 µas median [16th–84th percentile], days | 93 µas median [16th–84th percentile], days |
|---|---:|---:|---:|
| 2017-01-01 | 32 | 24 [22–34] | 24 [21–34] |
| 2017-07-01 | 32 | 30 [22–58] | 26 [22–54] |
| 2018-01-01 | 1,005 | 1,611 [1,056–5,000] | 1,465 [717–5,000] |
| 2018-07-01 | 1,363 | 1,748 [1,314–5,000] | 1,836 [1,280–5,000] |
| 2019-01-01 | 1,400 | 1,758 [1,546–2,345] | 1,761 [1,515–2,506] |
| 2019-07-01 | 1,377 | 1,733 [1,568–2,263] | 1,731 [1,547–2,360] |

The ranges summarize best-fit periods across simulations, not confidence intervals. The upper search bound is 5,000 days.

| Outcome across the six nested cutoffs | 106 µas | 93 µas |
|---|---:|---:|
| Both 2017 best fits give periods under 200 days | 94/96 | 95/96 |
| Both early fits go short and the orbit beats no orbit in all three late tests | 92/96 | 89/96 |
| All three late best fits fall below 80% of 1,778 days (about 1,422 days), as the real fits do | 0/96 | 1/96 |

The real late forecast errors (45.6, 46.4 and 58.5 µas) are comparable to the 93 µas injection medians (66.3, 43.3 and 53.3 µas). The mismatch is mainly the *period* the real fits choose, not an inability of an orbit to predict better than ordinary astrometry. Across the earlier independent-Gaussian, shared-visit-floor and shuffled residual simulations at 106 µas, the last pattern appeared in 4/192, 9/192 and 5/192 respectively. Do not pool noise models, treat the overlapping cuts as independent, or interpret the exploratory threshold as a p-value. Gaia's published period has a formal uncertainty of 419 days. A real orbit near 1,400–1,500 days remains plausible; a no-planet explanation was not tested by this experiment.

Original analysis sequence · run `inject_00080_orbit.py` with a new output directory and `--mode visit-wild --trials 96 --workers 7 --seed 80081780 --amplitude-uas 93`. Then run `summarize_00080_injection.py` with the same directory and `--visit-wild`. [Trial summaries](inventory.jsonl#L9) · [106 µas visit-noise report](../asoi-00080-injection-visit-wild-20261208-nICY1U/RESULTS.md) · [real cutoffs and Gaia-4 b control](../asoi-00080-cutoff-sweep-20261208/RESULTS.md).
