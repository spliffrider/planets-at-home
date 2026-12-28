# Additional Kepler transits at 30–180 days on the Gaia DR4 sample

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **No new candidate passed.** The closest case, a 101.35 d feature on Kepler-125, depends on a very long transit window and on the light-curve reduction. The controls show both the ability to recover known planets and the risk of missing events that shift in time.

## Previous work, shared observations and new question

The [8 December overlap](../troi-kepler-overlap-20261208-kohd7nvs/RESULTS.md) and [Kepler-1513 study](../kepler1513-11d-gaia-20261208-lz9v_asm/RESULTS.md) tested Gaia timings and narrow period neighbourhoods. The [12 December additional-transits screen](../gaia-kepler-extra-20261212/RESULTS.md) covered 0.6–30 d with Q0–8 training and Q9–17 testing. **New question:** do longer periods above 30 through 180 d, estimated from separated quarters spanning the mission, predict additional dips in interleaved quarters?

The [shared input manifest](../gaia-kepler-extra-20261212/inventory.jsonl#L3) holds Gaia DR4 and DR3 IDs, Gaia-TROI labels and ephemerides, KIC, KOI names and dispositions, MAST Kepler DR25 long-cadence product IDs, quarters and SHA-256 values. Loaded the same 313 files, verifying the hashes, KIC, quarter, release and time system. Of 21 matched sources, again exclude the known binary KIC 7886329 and single-quarter KIC 10788461. Gaia provides the selection and time masks, not independent validation. All observations already contributed to earlier searches. SAP and PDCSAP are reductions of the same pixels. No new downloads.

Keep only positive finite SAP and PDCSAP with quality zero. Apply the prior masks (`check_kepler_extra.py`) for all 34 [KOI rows](../troi-kepler-overlap-20261208-kohd7nvs/inventory.jsonl#L38), including the false positive, and Gaia transit windows converted to BKJD TDB. The mask for timing-variable Kepler-1513 b extends ±0.85 d. Kepler-1513 c at 841.4 d has no transit time in the archived waveform table. It cannot be masked at a known phase. These lists are not a complete literature census.

## Fixed timing test

Reserve Q2, 4, 7, 10, 13 and 16 where present (108 quarters, 318,613 usable cadences). Nominate on the remaining 205 quarters, 524,930 cadences only. The split is new to this test; results are exploratory. Each saved file lists the exact quarter coverage. Q0–17 was not continuous on every source.

- Primary: subtract a running 141-cadence median within quarter and continuous segment, clip discovery PDCSAP at seven robust quarter scatters, weighted box least squares on log-spaced periods and 0.10–0.50 d durations. Refine near distinct peaks only on discovery data. Freeze 16 clocks per target. [Training](inventory.jsonl#L2), 00:33:53 UTC, 1,245,540 coarse periods over 19 stars. [Testing](inventory.jsonl#L8), 00:33:57 UTC, includes the hash of the frozen file, cycle, BKJD, quarter, depth and noise by event.
- On both sides measure the unchanged box relative to a local straight line, with ≥3 points in each sideband (0.8–2 durations from centre), and ≥3 points and ≥45% nominal cadence coverage in transit. Errors use the larger of local residual scatter and the PDCSAP quarter noise proxy. Use the prior robust depth estimator (`check_kepler_extra_score.py`). Scores are depth divided by estimated error, not false-alarm probabilities.
- Discovery requires three individual PDCSAP events above 1.5, combined score ≥5, and ≥3 after removing the strongest event. Testing requires ≥2 events from different quarters individually above 1.5, PDCSAP score ≥4, SAP ≥2.5 and test depth between 0.35 and 2.8 times training. Flag alternating depths, half-phase dips and simple period ratios. Widening the test box by 50%, relaxing timing or changing masks is diagnostic only. The period-ratio flag covers 1–10 numerator and denominator plus integer or reciprocal through 30, so higher harmonics need separate checks.
- Of **304** primary trials, 263 have at least two measured test events. **35** clear the discovery gate; none of those has a test score above 2.87. The strongest of these, KIC 10666592 at 70.55890 d, is 32.0033 times Kepler-2 b's period. Its wider box gives a score of 5.22, but not the frozen width. The [prior short-period alias analysis](../gaia-kepler-extra-20261212/RESULTS.md) already showed residual brightness variations at the known planet's period.
- **Post-hoc sensitivity:** correlated variability and unrecovered known controls motivated 41-cadence median subtraction, five-scatter clipping, 0.09–0.27 d trial widths and a coarser period grid. Repeat on the same quarter split. [Training](inventory.jsonl#L6), 00:35:41 UTC, 958,110 coarse periods; [testing](inventory.jsonl#L7), 00:35:46 UTC. Of 304 trials, 241 have at least two test events, 22 meet the discovery gate and the largest test score overall is 2.58. These are not 304 independent additional experiments.

## KIC 10489206 / Kepler-125: a broad dip is not enough

DR4 2086439488284337536, TROI-00293, KOI-251.01 and .02 at 4.16438 and 5.77440 d. The sole primary period passing the PDCSAP test gate was **101.349268 d** at BKJD **157.431722**, duration **12 h**, the longest allowed. Training PDCSAP gave 533 ± 115 ppm (5 events, score 4.63, below 5). Test PDCSAP gave 480 ± 110 ppm in Q4, 13 and 16, but SAP only 178 ± 80 ppm (score 2.21, below 2.5). Widening the known KOI masks does not repair the discrepancy. No promotion.

- [Width diagnostic](inventory.jsonl#L4): FITS header radius 0.499 solar and log g 4.757, negligible companion mass and undiluted 500 ppm depth imply a central circular duration of **5.37 h**. At the same clock, PDCSAP gives 33 ± 98 ppm in training and 153 ± 171 ppm in the two measurable test windows at this width. This is a scale estimate, not an exclusion of eccentric or diluted systems.
- [Injection](inventory.jsonl#L3): adding a 500 ppm exposure-integrated box before filtering at the same 5.37 h width contributes 474 and 459 ppm to those estimates. At 12 h the shorter filter reduces the observed test depth to 37 ± 66 ppm but also attenuates a 500 ppm injection to an additional 309 ppm. Filtering alone is not a decisive veto. These are single-clock recovery checks, not a population sensitivity estimate.

## Known systems as checks

In separate controls lift one KOI mask at a time for every tabulated signal in the period range. These reuse the same data. The primary search recovers and passes Kepler-150 e, Kepler-89 e and Kepler-1513 b. The shorter filter ranks all six real planetary signals first; four meet the repeat gates:

| Unmasked KOI | System | Short-filter period (d) | Usable test events | Test PDCSAP score |
|---|---|---:|---:|---:|
| K00408.03 | Kepler-150 e | 30.82596 | 8 | 10.18 |
| K01837.01 | Kepler-969 b | 34.17329 | 12 | 7.18 |
| K00509.03 | Kepler-171 d | 39.60196 | 11 | 2.59 |
| K00094.03 | Kepler-89 e | 54.32219 | 4 | 43.25 |
| K03678.01 | Kepler-1513 b | 160.89438 | 3 | 17.44 |
| K02078.02 | Kepler-1086 c | 161.51400 | 0 | Not measured |

The false-positive KOI K00408.05 at 93.803766 d produces no passing signal. Half of Kepler-1513 b's period and twice Kepler-150 e's also pass numerical gates but show alternating depths or a half-phase dip. These are not other planets.

[Lost controls](inventory.jsonl#L5): Kepler-1086 c's three predicted test windows have 2, 0 and 2 in-box points after masks; omitting the Gaia mask leaves only one usable window. Kepler-171 d's three Q16 events show apparent brightening at the frozen clock. Trying 25 common Q16 offsets within ±0.245 d, the best is **+0.22462 d (5.39 h)**, giving 719 ± 88 ppm in PDCSAP and 644 ± 86 ppm in SAP. This was selected after seeing Q16 and cannot count as a successful prediction or a demonstration of dynamical timing variations. Future work could test a time-varying ephemeris using separate event blocks and compare against a simple period correction.

The analysis used nomination (`check_kepler_long.py`) then scoring (`check_kepler_long_score.py`), supplying that path as argument. Repeat both with `--short` for the diagnostic pass; run width and injection (`check_kepler_long_width.py`) and control timing (`check_kepler_long_controls.py`) on the same directory. No outreach.
