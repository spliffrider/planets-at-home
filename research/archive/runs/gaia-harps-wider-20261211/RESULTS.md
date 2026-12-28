# Gaia DR4 × HARPS: 534 more targets and six controls

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

No secure new planet. The most convincing independently recovered waveform belongs to [HD 157172 b](https://www.exoplanet.eu/catalog/hd_157172_b--978/), not a new signal. No outreach.

## Search

[Sample](inventory.jsonl#L168) · selection and retrieval (`query_harps_wider.py`) · nightly search (`check_harps_wider.py`) · [predictions](inventory.jsonl#L167). Start with [1,777 matched Gaia DR4 identities](../harps-drs-reverse-gaia-20261210/RESULTS.md). Remove Gaia main and supplemental two-body and exoplanet candidate matches and [the 93 previously targeted](../harps-new-clocks-20261210/RESULTS.md). Select 30–750 qualifying HARPS exposures and exclude hits from the previous NASA pscomppars snapshot (DR3 ID or position within 5 arcsec), retaining six named controls. Absence from that table neither establishes novelty nor rules out published candidates.

49 [ESO catalogue](https://www.eso.org/qi/catalog/show/416) queries, 41,219 distinct raw IDs, counts checked for each name, 25,092 nightly/setup bins after cuts. Train on first 70% or 59%, preserve calibrated pre/post-fibre and mask offsets, linear slope, 3 m/s floor. Scan single sine/cosine from 1.53 d to min(5000 d, 90% training span). Highest training peak predicts held-out velocities with no recalibration. 361 search stars and five controls had usable tests; WASP-20 had only 17 bins. HD 7199, HD 45364, HD 76700, HD 564, HD 25171 recover listed periods within 2%. No completeness claim.

Exploratory screen: leading periods within 5% (70% / 59% ratio), first training improvement >17 in chi-square, both test improvements >6, first amplitude <500 m/s. 17 pass, including the five tested controls. Overlapping cuts, not independent trials. No global detection significance.

## Dispositions of 12 other matches

Cross-check retrieval (`query_harps_wider_follow.py`) · separate-instrument and DACE checks (`check_harps_wider_follow.py`) · [results](inventory.jsonl#L101). For CORALIE and HIRES the fixed earlier HARPS prediction competes with the same per-configuration offset model, floors 6 and 3 m/s respectively. Alternative Keck releases overlap. Diagnostics from [DACE](https://dace.unige.ch/) HARPS reductions use the same photons.

- HD 157172 (105.18 d), HD 150433 (1029 d), HD 215456 (191.15 d): [Mayor et al., tables on pp. 22–24](https://www.eso.org/public/archives/releases/sciencepapers/eso1134/eso1134b.pdf#page=22) already report 104.84, 1096 and 191.99 d. HD 157172's 70% prediction improves 21 Keck velocities from 5.05 to 3.68 m/s RMS with a diagnostic scale 0.96 ± 0.20. The shorter training cut gives 3.71. HD 150433 is much weaker (4.38 → 4.42 on 52 Keck points).
- [HD 3964](https://www.exoplanet.eu/catalog/hd_3964_b--8703/) ~1122 d, [HD 9578](https://academic.oup.com/mnras/article/450/3/3127/1063872) ~498 d, [GJ 479 / HIP 61629](https://tuhat.helsinki.fi/ws/portalfiles/portal/286774939/1906.04644v2.pdf#page=164) ~11.3 d: previous attention, activity concerns. HD 9578's velocities correlate with H-alpha at 0.79 and line width at 0.73.
- HD 88725 63.19 d worsens 31 Keck velocities from 4.08 to 4.41 m/s. HD 202628 15.09 d worsens 63 CORALIE measurements from 15.43 to 17.91 m/s. HD 205294 4.59 d has strong line correlations and a >100 m/s span; HD 96445 8.40 d is unstable to curvature and line contrast. Not robust planets.
- HD 125881 55.28 d: holdout spans only 0.33 cycle. 18 CORALIE velocities give 10.63 → 10.88 m/s (offsets) or 10.24 → 9.92 with slope. Not decisive. The full HARPS peak moves to 37 d. HD 118563 13.76 d: 29 nightly bins; a 600 d rival wins five of 17 observing-run omissions and a 919 d peak wins one. Follow-up below.

## Gaia and correlated sampling

Checks (`check_harps_wider_gaia.py`) · [outputs](inventory.jsonl#L102) · null replays (`check_harps_wider_null.py`) · [counts](inventory.jsonl#L166). Direct astrometric requests timed out. Used [ESA golden sample](https://cdn.gea.esac.esa.int/Gaia/gdr4/Golden_sample/EpochAstrometryGoldenSample/) via extract_gaia_auxiliary.extract_product and the cls-blind-gaia-20261210 index, retaining exact IDs and range receipts. Photometry from ESA datalink EPOCH_PHOTOMETRY, Gaia DR4, VOTable zip, VALID_DATA=false. Five chronological group holdouts with separate astrometric position, motion, colour and parallax baseline plus unrestricted circular sky coefficients. Brightness test uses free sinusoid vs constant, requiring G S/N >200 in the sensitivity replay; raw HD 125881 has a severe outlier with G S/N 7. These are exploratory fixed periods selected with HARPS, not blind independent detections.

- HD 118563 (6161742228112135424), 59 strict Gaia transits. 13.76 d and 600 d worsen held-out astrometry 0.049 → 0.051 and 0.054 mas. Expected edge-on angular signals only 0.0004 and 0.0188 mas. G gives 2.25 → 2.53 and 2.29 mmag. No corroboration; not a mass exclusion.
- HD 125881 (5853300216982678400), 139 strict transits. At 55.28 d astrometry 0.0545 → 0.0560 mas; G 1.83 → 1.81 mmag with S/N cut. No useful confirmation.
- HD 157172 (4122133830616441728), 70 strict transits. 105.18 d astrometry 0.0585 → 0.0609 mas, G 1.62 → 1.50 mmag. Neither establishes the nature of the RV signal.

Sign-flip residuals about the full-data HARPS slope/offset model and repeat the entire frequency grid, grouping successive visits separated by ≤10 days. Peaks at least as strong: HD 118563 161/2048, HD 125881 377/2048 (vs 0/2048 using separate nights), HD 157172 0/2048. At 120-day grouping: 183/2048, 19/128 and 1/2048 respectively. These are conditional stress tests on the full-series grid, not a population false-alarm rate. No rejection of all companions.

Future searches should reserve whole seasons upfront and inspect multiple periods after accounting for established companions.
