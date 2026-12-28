# Do HARPS-N periods predict CARMENES velocities on the same Gaia stars?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No new target passes.** Only one of nine primary forecasts improved the held-out fit at all, and that gain disappeared on deleting one night. The test recovered a known planet and a signal close to a known stellar rotation period. A repeat on two spectrographs by itself need not be planetary.

## What is new

Checked the project COVERAGE, RUNS, targets/VELOCITIES and HARPS, reports, per-run inventory.jsonl and newer local runs by source ID and aliases. The [previous HARPS-N screen](../harpsn-gaia-20261208-xjojdas0/RESULTS.md) tested Gaia orbital solutions and a separate acceleration case. The [CARMENES screen](../carmenes-reverse-gaia-20261210/RESULTS.md) tested Gaia waveforms and within-survey splits. Neither tested the strongest HADES sinusoid as a fixed prediction on all matched CARMENES stars. Adapt the [NEID → CLS design](../gaia-neid-cls-transfer-20261212/RESULTS.md). Gaia provides identity and catalogue flags, **not an independent planetary measurement**.

Intersect the two earlier matches.json files on both DR3 and DR4 IDs, including the CARMENES proper-motion check. Of 20 pairs require ≥20 HARPS-N nights and ≥18 listed CARMENES corrected observations. Separate 10–17 listed observations as sparse, not primary. Five others never enter the velocity fits. Separate known hosts from the earlier NASA DR3 and position comparison; no flags on the selected objects in the matched Gaia main, supplementary, candidate or acceleration snapshots. This is not exhaustive novelty clearance.

**Freeze:** [training observations, identities, catalogue checks, criteria and predictions](inventory.jsonl#L26), SHA-256 8bd1b357b8e5b9eeedc091bd9f8da7309bd4b39257a6591758d01fabc8cafe6f at 01:52:38 UTC, before successful CARMENES retrievals starting 01:52:57 and [scoring](inventory.jsonl#L27) at 01:54:07. Counts and earlier dispositions were known. The candidate forecasts use only [HADES VizieR J/A+A/664/A65](https://cdsarc.cds.unistra.fr/viz-bin/cat/J/A+A/664/A65) in the earlier hades.tsv: 1,136 measurements, 1,074 binned nights across the selected stars. Times are BJD−2400000 restored to full BJD. Use time and target with table row index, not record number alone, for identification.

**Holdouts:** 700 rows → 656 CARMENES nights. Seven stars reuse the cached carm-velocities.json and exact previously tested nights (corrected SERVAL a_rv in m/s despite TAP metadata; no separate flag column). These tests are exploratory. For GJ 450 the actual 113 rows agree with the archived vis-rv-008.csv despite a source count of 111. Eight other stars gain [public DR1](https://carmenes.cab.inta-csic.es/gto/jsp/dr1Public.jsp) time series not previously found here, 167 rows / 1,712,941 bytes → 154 usable nights. Initial name resolution failed; eight retry CSVs, requested IDs, status, timestamps and counts preserved. Require unique TIMEID, FLAG=0 and numeric AVC, E_AVC. Data are small CSVs even though the service response type says FITS. No extra epochs from CCF or other reductions. The two instruments share some seasons and stellar variability, not exposures. No outreach.

## Fixed prediction

Per survey use inverse-variance weighted nights (rounded BJD), best single formal uncertainty per night and 2 m/s additional scatter in quadrature. Search HADES for one sine and cosine with simultaneous intercept and slope, 1.53 days to 1.12 times the observed span. Test the highest-ranked frequency, phase and amplitude unchanged. On CARMENES refit only intercept and slope under both hypotheses. Gain is χ²(null) − χ²(forecast); negative is worse. Follow-up rule: gain >9, positive after each night deletion, without slope and with activity covariates. This is a ranking rule, not a significance threshold. Other four HADES peaks and published periods are diagnostics only.

| Star | CARMENES data | H/C nights | HADES period (d) | K (m/s) | Gain |
|---|---|---:|---:|---:|---:|
| GJ 70 | new | 27/20 | 14.26976 | 3.44 | −19.48 |
| GJ 3649 | new | 22/20 | 9.62156 | 2.55 | −17.65 |
| GJ 606 | new | 27/18 | 21.17003 | 4.87 | −14.78 |
| GJ 2128 | new | 24/18 | 3.79043 | 2.21 | +0.48 |
| GJ 2 | reused | 107/52 | 10.90821 | 2.82 | −39.85 |
| GJ 26 | reused | 54/58 | 38.81967 | 3.22 | −58.61 |
| GJ 408 | reused | 49/59 | 8.14528 | 1.82 | −14.39 |
| GJ 450 | reused | 38/107 | 11.07903 | 3.16 | −22.62 |
| GJ 793 | reused | 26/51 | 23.12865 | 2.02 | −21.52 |
| GJ 47 (sparse) | new | 89/9 | 31.57495 | 1.86 | −4.00 |
| GJ 4306 (sparse) | new | 145/11 | 31.79792 | 1.79 | −1.14 |
| GJ 625 (control) | new | 156/29 | 14.62289 | 1.88 | −0.09 |
| GJ 740 (control) | new | 125/29 | 35.42438 | 2.96 | −7.15 |
| GJ 49 (control) | reused | 126/80 | 19.10894 | 3.82 | +18.43 |
| GJ 686 (control) | reused | 59/95 | 15.50531 | 3.30 | +43.10 |

## What survives stress tests?

- **GJ 2128 / J17166+080 / 4395113396338721024** drops to −0.94 on the least favorable single-night deletion and −0.18 with Hα, differential line width and chromatic index in both models. No other primary improves the full held-out fit. No rank 2–5 gain exceeds +4.25 for an unlisted target.
- **GJ 450 / BD+36 2219 / 4031586157514097024** is interesting only after relaxing the amplitude, a post-selection diagnostic. Fitted signed fraction 0.37 ± 0.11 of the HADES wave. [By season](inventory.jsonl#L28), splitting on gaps >100 d, the four fractions are −0.29 ± 0.27, −0.02 ± 0.25, +0.58 ± 0.28 and +0.70 ± 0.17. The last 72 nights beyond HADES alone give gain +16.48 and fraction 0.67 ± 0.14; adding four activity and line indicators there leaves 0.66 ± 0.15. That subset is not a new holdout. Twice this clock is 22.16 d, consistent with the [SuperWASP rotation estimate 22.8 ± 1.0 d](https://carmenes.caha.es/ext/theses/phd.ucm.diezalonso.pdf#page=116). A variable harmonic or alias remains plausible. Neither an activity identification nor a stable planet prediction.
- **Controls:** GJ 686 also scores +43.32 at the published 15.53 d, but GJ 625 and GJ 740 score −0.30 and +8.33 at the published periods. Even known planets need not pass this simple test. GJ 49 scores +30.59 at the known 13.8508 d while the blind 19.109 d wave also passes. [Perger et al.](https://arxiv.org/abs/1903.04808) identified stellar rotation at 18.86 d on overlapping observations. At 19.109 d Hα has nominal fixed-frequency p=0.0024 in HADES and 0.00010 in CARMENES; adding Hα and line width reduces gain to +7.75. GJ 740's top period is close to the catalogue rotation period and appears in both HADES Ca II and CARMENES Hα.

[Pinamonti et al.](https://www.aanda.org/articles/aa/pdf/2022/08/aa42828-21.pdf) already searched these HARPS-N measurements, including activity modelling; the data were not blind to the literature. Indicator F-tests at frozen periods and night-sign diagnostics are uncorrected; they ignore correlated noise, period uncertainty and selection. Night signs test a positive projection, **not** agreement at the full frozen amplitude. Independent instruments can observe the same active regions. No full eccentric, multicomponent or evolving-activity model here. Do not interpret the negatives as exclusions.

Offline verification: freeze (`check_hades_carm_transfer.py`) with argument **freeze**, score (`score_hades_carm_transfer.py`), season checks (`check_hades_carm_seasons.py`). These compare regenerated outputs with the immutable records. Bounded retrieval (`query_hades_carm_transfer.py`) is unnecessary on replay.
