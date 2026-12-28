# Gaia-ASOI-00976: holdout checks before outreach

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Decision:** retain as an interesting catalogue candidate, but do not prioritize outreach on this evidence. Fitting the full Gaia time series helps the orbit model, but reproducing that improvement on scans withheld from the fit is harder. Independent LAMOST RVs remain limited to one night and cannot validate the amplitude or phase.

## Held-out scans

I combined CCD observations within transits, kept adjacent transits separated by no more than one day in a single visit group, and split those groups into five consecutive blocks. I held each block out in turn. Fits searched period, eccentricity, and phase anew on the training data; no catalogue orbit was used as the test prediction or to seed the broad search. All models include position, proper motion, parallax, and a colour term. Additional terms model acceleration, third/fifth scan-angle harmonics, or a projected Keplerian with four linear Thiele–Innes coefficients. The broad search covers 20–5,000 days, with a 0.025 mas transit error floor. RMS below pools the held-out residuals, counting each transit once.

| Data and model search | Single-star RMS (µas) | Keplerian RMS (µas) |
|---|---:|---:|
| 00976, broad; 153 transits / 49 visit groups | 44.18 | 51.31 |
| 00976, 900–1,800 d (catalogue neighbourhood) | 44.18 | 47.51 |
| 00976, 200–5,000 d and 0.040 mas floor | 44.05 | 51.96 |
| 00976, stricter AF quality subset; 116 transits | 46.48 | 48.94 |
| Confirmed Gaia-4 b, broad; 93 transits / 40 visit groups | 149.95 | 35.63 |

For 00976, the broad-search orbit had lower RMS than the baseline in just one of the five blocks. Best training periods were about 1,178, 1,565, 21, 2,309 and 2,703 days. For Gaia-4 b they were 576–582 days. The result is not driven by one densely observed block: equal-block RMS also favours the single-star model for 00976. The broad-run single-star fit on **all** data has RMS 40.45 µas vs 36.22 µas for the orbit. Adding acceleration or scan harmonics did not predict the held-out blocks better than the single-star fit either. A separate forward-only split (train on first three blocks, predict last two) sometimes gives the orbit a modest advantage, but the preferred period there changes from 50 days in the broad search to 647 days in the longer-period sensitivity run; it does not recover the catalogue period. Do not interpret five overlapping training sets as five independent experiments.

## Catalogue diagnostics

Gaia's circular-model periodogram peaks at about 1,318 d, or 1,381 d when it includes scan-angle harmonics. The combined scan-angle amplitude is 9.9 µas (amplitude/error 1.71). This does not show a strong measured scan-angle effect, and is based on the same Gaia observations. A 10″ cone returned four other Gaia sources; the nearest is 6.24″ away and G=19.58 (target G=11.71). This is not a check for unresolved companions. The queries returned no rows from the main acceleration table or supplementary multiple-orbit table for this source; absence of those rows does not rule those possibilities out. [Gaia scan-angle diagnostics](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_main_source_catalogue/ssec_dm_spurious_signal.html)

## Interpretation and reproduction

This is a robustness screen, not proof the companion does not exist. The available Gaia data span only ~1.4 nominal orbits; it is easy for an eccentric model to fit a time series better in sample without predicting withheld epochs. The reanalysis uses public AGIS-selected data, not the exact supplementary pipeline subset, and a practical bounded search, not a fully calibrated orbit posterior or false-alarm test. Gaia-4 b is a useful recovery control, not a detection limit for 00976. The ~93 m/s semi-amplitude is conditional on the catalogue orbit and dark-companion interpretation, not a measured RV signal.

Original analysis sequence · `vet_orbit_prediction.py` with NumPy 2.5.4 and SciPy 1.18.1, specifying the earlier `asoi-00976-20261207T203455Z` run and a new output JSON path. For sensitivity runs: `--period-days 900 1800`, `--period-days 200 5000 --floor .04`, `--af-quality` (also requires Astropy 8.0.2), or `--tag gaia4`. The JSONs preserve per-fold residual RMS, weighted chi-square and fitted periods. The TAP receipts in this directory record the catalogue checks.

Next from home: benchmark the screen on more confirmed hosts and known false positives, then use it to rank the full field before requesting scarce observing time. Keep this candidate on the watchlist for genuinely independent precision RV or a longer astrometric baseline.
