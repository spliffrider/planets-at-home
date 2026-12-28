# Predicting earlier velocities from later NEID spectra of Gaia stars

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. Reuse the cached [California Legacy Survey (CLS)](../cls-blind-gaia-20261210/RESULTS.md), [NEID L2](../neid-reverse-gaia-20261210/RESULTS.md), [within-NEID fits](../neid-blind-clocks-20261210/inventory.jsonl#L1) and prior [northern test](../northern-doppler-20261208-ObX1MY/RESULTS.md). No downloads, messages or independent-data claims for alternate reductions. Exact DR3 and DR4 source matches required. Gaia supplies identity, not a velocity detection.

New question: can a period, phase and amplitude derived from NEID alone predict the *earlier* CLS velocities without shifting the phase? Of 54 matches, 27 have no row in the checked CLS planet list, exact NASA DR3 planet matches, Gaia candidate or main/supplementary orbit snapshots. Primary sample ≥18 usable NEID nights; retain HD 217107 separately as known control. Earlier CLS and NEID screens often used these same spectra within each survey. Only HD 217107 had a matching prior CLS independent validation record (opposite direction). HD 10436 and HD 31966 missed the earlier CLS threshold. This is exploratory, not a blind discovery trial.

Primary: highest NEID-only sinusoid, 1.53 d through 1.12 times the NEID baseline, setup constants and trend. Keep four runners-up as diagnostics. Test against a CLS model that allows separate offsets and one common slope under both hypotheses, with curvature and activity sensitivity checks. Don't promote a marginal or single-night improvement. Preserve all test outcomes, including negative results.

## Outcome

**No new planet established.** [Training archive, exposure IDs, aliases, prior coverage and predictions](inventory.jsonl#L6) saved 00:08:48 UTC before [scoring the earlier measurements](inventory.jsonl#L9) at 00:09:05 UTC. Code (`check_neid_cls_transfer.py`): run freeze then score in fresh output paths. Same NEID era and version splits (`check_neid_reverse_gaia.py`), 2.5 m/s extra scatter (noise proxy ≥1 m/s, zeros aren't exact), published CLS setups and floors (`check_cls_blind_gaia.py`). The shared files include exact epochs and zero-based table row IDs. Selecting only targets from the catalogue snapshots is **not** a sufficient check for newness. No trials correction, fitted amplitudes are diagnostic, gains are χ²(null) − χ²(frozen prediction), and the signed signal is not rephased when calculating gains.

25 screened targets (2,500 NEID and 4,584 CLS instrument-night bins), plus the known control. Two other eligible identities have only 13–14 NEID bins. Only two nominally unlisted top periods gave positive linear gains. These tests are neither complete nor hard exclusions; some raw NEID series have extreme outliers.

- HD 217107: 7.126815 d, recovered control, RMS 99.10→24.89 m/s on 504 earlier bins. No attempt to model the outer orbit.
- HD 126053 (3654496279558010624): 110→331 bins. Period 10.91764 d, K 0.96 m/s, gain 8.48; relative amplitude 1.00 ± 0.34 (formal). Positive after any single deletion and under curvature. This planet was [already reported by NETS](https://arxiv.org/abs/2609.32097). Treat it as an unplanned low-amplitude recovery, not a discovery.
- HD 10436 (512129087182637696), 21.864 d, 64→25 nights: RMS 3.39→3.43 m/s. HD 31966 (3392510077730740480), 17.263 d, 24→29 nights: 3.31→4.49. Neither prediction improved the test.

## HD 50692 = 37 Gem (3381727613874753536)

118 NEID nights → 80 Keck HIRES and 121 APF nights. Same [NETS spectra and published indices](../northern-doppler-20261208-ObX1MY/RESULTS.md), matching all 88 published times to the archive within 0.000006 d; HD 126053 matches all 100. No second detection from those records. Activity analysis (`check_neid_cls_indices.py`) · [numbers](inventory.jsonl#L8) · [split by spectrograph and NEID setup](inventory.jsonl#L2) · code (`check_37gem.py`).

- Primary 25.99213 d K 1.17 m/s, pooled gain 2.69 but −0.05 after omitting the most helpful bin. Calcium infrared and S index have power there (nominal p 0.00076 and 0.012, uncorrected; indicators correlated). Adjusting the 88 shared nights for all six indices reduces signed velocity from 0.99 to 0.73 m/s. Activity is plausible, not demonstrated to be the cause. The [survey's earlier tentative long-period signal](https://arxiv.org/pdf/2506.23704#page=18) is a separate issue.
- Secondary rank 5, 49.04658 d K 0.98. HIRES gain +8.64 and APF −4.01 when each has its own trend. Signed amplitudes +1.97 ± 0.63 and −0.33 ± 0.43 m/s. No strong match in the 88-night activity series.
- [Replay](inventory.jsonl#L1) · code (`check_37gem_replay.py`). Allow period shifts by ±one NEID frequency resolution element on 801 steps, marginalize over 1.5 m/s Gaussian sine and cosine coefficients. Project out instrument-specific constants, trends and the other nominated period. NEID+Keck choose 49.070 d, yet APF RMS 3.32→3.42 m/s, or 3.39 after period averaging. Held log score −1.36; negative in all six variants for both periods. Not compelling across instruments. This is post-selection; no strong rejection either.

## Diagnostic only: HD 127334 (1491593733326694912)

Extreme-point replay (`check_neid_cls_extreme.py`) · [exact dates and coefficients](inventory.jsonl#L5) · [all outcomes](inventory.jsonl#L4). Eight targets had NEID deviations from the median >max(25 m/s, 10 raw median absolute deviations). For a low-amplitude sensitivity check only, omit those bins and setups left with <3 nights. No change to source files. This is post hoc and can suppress real signals. No leading peak in these eight gave a robust improvement. Two **secondary** peaks on HD 127334 warrant noting after four omitted bins: 276 NEID vs 124 Keck, 139 APF and 30 Lick. [Frequency check and NETS overlap](inventory.jsonl#L7) · code (`check_127334_year.py`).

- 1,598 d, Keck supports it but APF worsens; weighted joint gain 30.82 falls to 7.19 after accounting for annual and semiannual motion. The 409 matching NETS spectra of 410 (within 0.000006 d; 184 nightly bins after matching and excluding flagged dates) are shared with NEID. They show nominal sodium power near that frequency, over a baseline shorter than one putative cycle.
- 52.09757 d, K 0.42 m/s: the sign agrees in each instrument, but fitted amplitudes differ. Raw CLS gain +5.48. Test with separate slopes and scatter scaled to each spectrograph's no-signal residuals. Joint gain 31.74 versus 29.99 at 365.25/7 = 52.17857 d. A local scan prefers 52.115 days, gain 31.91. If each spectrograph can have its own exact seventh annual harmonic, only 1.33% of weighted power in the proposed waveform remains distinguishable; adding two coefficients at the nominated period then gains only 3.08. This is a geometric degeneracy, **not** proof of an artifact. Also note 40 exploratory extra peaks in this replay. No planet significance inferred.

**Decision:** keep 52.10 d as a weak watchlist feature only. For a useful next check seek precise, non-overlapping velocities from another observatory with a long baseline and activity measures. Explicitly model annual contamination. Additional reductions of the same spectra do not settle it. No emails.
