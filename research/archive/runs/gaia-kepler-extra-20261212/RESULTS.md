# Additional transits in Kepler light curves of Gaia DR4 hosts

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **No new planet candidate.** Of 190 frozen clocks on 19 stars, only one passed the repeat screen. It is nearly the known period of Kepler-2 b. A smooth brightness model at that period removes the apparent extra dip. Two known small planets recovered in separate controls.

## Shared observations and new question

The [8 December Gaia–Kepler overlap](../troi-kepler-overlap-20261208-kohd7nvs/RESULTS.md) tested fixed Gaia times and searched ±0.75% around each period for 20 targets. [Kepler-1513](../kepler1513-11d-gaia-20261208-lz9v_asm/RESULTS.md) was searched separately near 11.25–11.55 days. **New question:** after masking all tabulated Kepler Objects of Interest (KOIs) and Gaia transit windows, can a different 0.6–30 day clock found in early Kepler quarters predict the later quarters without any timing adjustment?

Reuse the original Gaia DR4 transit table, DR4–DR3 neighbourhood and Kepler cross-match, [KOI snapshot](../troi-kepler-overlap-20261208-kohd7nvs/inventory.jsonl#L38), and MAST Kepler DR25 long-cadence files. The [manifest](inventory.jsonl#L3) records DR4 and DR3 IDs as strings, KIC, Gaia TROI label, period/epoch/duration in days (BKJD TDB), KOI aliases and ephemerides, original run, exact exposure products, quarter, URLs and hashes. See the [earlier retrieval list](../kepler1513-11d-gaia-20261208-lz9v_asm/inventory.jsonl#L14) for the separately saved 18 quarters. No new downloads. No raw Gaia epochs were used to validate a Kepler period. This reuses the same Kepler observations as the original searches, so later quarters are withheld only within this experiment. SAP and PDCSAP use the same photons.

- 21 exact cross-matches. Excluded KIC 7886329 (DR4 2126832075152553472, TROI-00967, KOI-6930.01): published 0.5674939 d eclipsing binary, Gaia period a 5:2 alias. Excluded KIC 10788461 (DR4 2130991596358782464, TROI-00347, Kepler-1530): Q10 only. These exclusions account for 19 of 332 quarter files.
- 313 distinct analyzed products, SHA-256, FITS ID, release, quarter and time system checked. Quality-zero, positive finite joint SAP/PDCSAP cadences. Q0–8: 481,634 before masks, 392,275 after; Q9–17: 554,260 before, 451,268 after. Missing quarters are not interpolated. The exact per-quarter BKJD coverage and counts are in [training](inventory.jsonl#L2) and [testing](inventory.jsonl#L5).
- Mask the 34 KOI clocks including false positive K00408.05, out to one reported duration on either side (minimum 0.06 d; 0.85 d for Kepler-1513 b given timing variations). Also mask half phase ±0.85 durations for deep (>3000 ppm), short (<6 d) KOIs. Apply each Gaia timing mask ±0.90 durations (minimum 0.04 d), converting the reference time TCB → TDB and scaling period as in the earlier run. The [cached orbital table](../harpsn-gaia-20261208-xjojdas0/inventory.jsonl#L90) gives Kepler-1513 c at 841.4 days without a transit epoch: flagged for period comparisons, no invented time mask. The KOI table is not a comprehensive literature census.

## Fixed timing test

Subtract an 81-cadence running median separately within each quarter and segment (gaps >0.2 d), then apply masks. On early PDCSAP only, clip at ±7 robust quarter scatters and run weighted box least squares on log-spaced periods (2,622,858 coarse periods across the discovery sample), 0.05–0.25 d trial widths. Refine near distinct peaks in training only; keep ten per source with width ≤16% of period. [Frozen clocks](inventory.jsonl#L2) saved 00:19:48 UTC; [scores](inventory.jsonl#L5) saved 00:19:55 UTC with input hash. Each test uses only the saved period, centre and duration, never realigned with the late quarters.

Measure depth per event relative to the average of both sidebands at 0.85–2 durations from centre, ≥2 points in each band and inside the box. Weight events using quarter noise and sample counts, floor the noise at 70% of the median event noise, clip depths within three such scales of their median, inflate formal errors for excess dispersion. Scores below are depth/error diagnostics, **not** trials-corrected significances. Require ≥6 events in each half, early/late PDCSAP scores ≥5/4, late SAP ≥2.5, at least two late quarters above 1 and late/early depth ratio between 0.35 and 2.8. Flag strong secondary dips and alternating differences, and period ratios within 0.1% of small rational numbers (1–10 numerator and denominator, plus integer or reciprocal through 30).

| KIC | TROI | Top early period (d) | Early / late event score | Best late score of ten |
|---|---|---:|---:|---:|
| 3850464 | 00951 | 9.208576 | 5.55 / −0.95 | 2.20 |
| 4150804 | 00126 | 28.376763 | 3.71 / 1.25 | 2.00 |
| 5351250 | 00308 | 8.881007 | 3.50 / 1.06 | 1.06 |
| 5706966 | 00272 | 8.044187 | 4.63 / 0.25 | 1.13 |
| 5780885 | 00150 | 2.439497 | 4.17 / −0.19 | 1.98 |
| 6152974 | 00277 | 25.492974 | 4.32 / 1.02 | 1.44 |
| 6381846 | 00279 | 10.701286 | 4.00 / 0.34 | 1.20 |
| 6462863 | 00280 | 23.050298 | 3.39 / 0.06 | 2.43 |
| 8359498 | 00326 | 21.503709 | 3.56 / −1.10 | 1.50 |
| 9351316 | 00288 | 12.689531 | 2.78 / 0.52 | 2.56 |
| 9410930 | 00289 | 7.086435 | 3.68 / −0.93 | 1.24 |
| 9651668 | 00180 | 10.753965 | 4.85 / −1.07 | 1.41 |
| 9704384 | 00329 | 22.755106 | 4.11 / 1.12 | 1.12 |
| 10002866 | 00341 | 10.954806 | 2.50 / 0.83 | 2.31 |
| 10489206 | 00293 | 7.250602 | 4.40 / 1.23 | 1.71 |
| 10657406 | 00346 | 17.948208 | 2.48 / 1.14 | 2.27 |
| 10666592 | 00209 | 2.204447 | 7.38 / 5.73 | 5.73 |
| 10874614 | 00147 | 3.682821 | 4.53 / −0.15 | 1.61 |
| 11804465 | 00077 | 25.952760 | 4.38 / 0.71 | 1.39 |

## One alias, two controls

KIC 10666592, DR4 2129256395211984000, TROI-00209: 2.204446699 d versus Kepler-2 b's 2.204735417 d. The 0.25 d-wide trial sits near the masked transit. All 981 retained late in-box cadences fall 0.162–0.288 d after the known centre. The only other late scores above 3 occur on the same host near 2× and 7× the known period.

[Post-selection test](inventory.jsonl#L4): fit an offset and sine/cosine pairs at the known orbital frequency and twice that frequency on Q0–8 only. Subtract the frozen prediction in Q9–17. The apparent PDCSAP dip over 243 late windows falls from 19.30 ± 3.37 to −1.35 ± 3.37 ppm; the corresponding SAP estimate falls from 19.45 to −3.50 ppm. The smooth waveform suffices for this diagnostic. But inserting a 20 ppm exposure-integrated box at the frozen trial before detrending and refitting the early waveform recovers only 9.47 ppm extra in late PDCSAP. The model can absorb a nearby signal too. No separate detection and no exclusion of arbitrary weak planets.

Separate, same-data controls with one KOI mask lifted recovered Kepler-333 c (24.088830 d, 30 late windows, 304 ± 30 ppm) and Kepler-969 c (1.682957 d, 346 late windows, 65 ± 5 ppm) as first-ranked signals. Their aliases also pass some cuts; they are not additional objects. These two examples do not measure completeness. A subsequent search could test single or paired events beyond 30 days or fit explicit timing variations; the present fixed clocks do not cover those cases.

The analysis used nomination (`check_kepler_extra.py`), held-out scoring (`check_kepler_extra_score.py`), then alias diagnostic (`check_kepler_extra_alias.py`), each with the same fresh run directory as its sole argument. The initial nomination attempt stopped on a progress print after saving the manifest; the corrected run verified that manifest before fitting, with no late-quarter scoring until the freeze. No outreach.
