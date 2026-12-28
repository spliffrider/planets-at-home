# Gaia DR4 × ESPRESSO Legacy: independent velocity checks

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **No new planet verified.** A Gaia spectroscopic orbit for HD 172051, which would have had a Jupiter-scale minimum mass if real, fails in two independent ground-based data sets. The same comparison recovers a known large Doppler signal around π Mensae. These are targeted checks, not a population-wide exclusion.

## What was searched

The [ESPRESSO Legacy index](https://dace.unige.ch/downloads/open_data/dace-3g5jf9h8/files/timeseries/) has 815 target names. After resolving exact SIMBAD aliases (normalizing whitespace), 807 had an alias key, 771 gave a unique usable DR3 identity, and 744 linked to distinct DR4 sources using a unique `probable_match` no more than 2,000 **mas** apart in the [Gaia DR3-to-DR4 neighbourhood table](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_cross_match/ssec_dm_dr3_neighbourhood.html). The other 71 are unsearched by this match, not systems with no orbit.

The exact-ID queries returned 83 [NSS orbit rows](https://gaia.aip.de/metadata/gaiadr4/nss_two_body_orbit/) on 65 hosts, and 60 hosts in the [Gaia candidate table](https://gaia.aip.de/metadata/gaiadr4/gaia_exoplanet_candidates/). The sets overlap, and most of these are not new planet leads. Main and supplementary solutions are tabulated separately, not counted as separate companions. The [verified inventory](inventory.jsonl#L172) includes all 744 matches and reproduces the archive row counts from the successful queries; blank candidate fields do not establish novelty.

## What the velocities show

Here, K is velocity **semi**amplitude; the last column fits only the fixed Gaia curve, not an unconstrained new orbit. The fitted sign is not a classification: both signs were considered for an astrometric orbit because the ascending node can be ambiguous.

| Target | Gaia orbit tested | Independent velocities | Fitted Gaia-shape K |
|---|---|---|---:|
| HD 172051 | 5.503108 d, Gaia SB1 K = 162.9 m/s | ESPRESSO: 30 nights over 132 d, measured span 3.95 m/s vs predicted 324.76 m/s | +0.52 ± 0.87 m/s |
| HD 172051 | Same | HARPS: 22 nights over 1,044 d, measured span 5.01 m/s vs predicted 323.92 m/s | −0.26 ± 0.61 m/s |
| HD 21520 | 2.122965 d, Gaia SB1 K = 647.4 m/s | ESPRESSO: 22 night/configuration bins | +0.42 ± 3.78 m/s |
| HD 52265 | 73.1109 d, nominal dark-companion K = 322.4 m/s | HARPS: 56 night/configuration bins; simultaneous fit of the known planet | +1.17 ± 0.69 m/s |
| π Mensae | 2,171.9 d alternative astrometric orbit, nominal dark-companion K = 190.4 m/s | ESPRESSO: 41 night/configuration bins, spanning 201 d of this long orbit | −206.3 ± 2.2 m/s |

- **HD 172051:** Gaia used 25 of 29 primary velocity observations for the solution, with reported K uncertainty 24.1 m/s and bootstrap probability 0.64 (not a probability that the companion is a planet). Even after letting phase and periastron angle vary, exploring periods within five formal period errors and three eccentricities, and adding a 20 m/s white-noise floor to both spectrographs, the best model at the Gaia amplitude remains worse than separate constant velocities by Δχ² ≈ 497. This rejects the reported orbit at that amplitude, not all possible planets or any particular explanation for Gaia's fit.
- **HD 21520:** Varying phase and orientation likewise does not rescue the Gaia SB1 prediction. The independently validated [25.13-day sub-Neptune](https://www.ipac.caltech.edu/publication/2024MNRAS.534.3744N) is a different signal and is unaffected by this comparison.
- **HD 52265:** HARPS recovers 119.140 d and K ≈ 40.9 m/s for the [known 119-day planet](https://exoplanetarchive.ipac.caltech.edu/overview/HD%2052265%20b). The nominal Gaia 73-day curve does not reproduce a second large signal. This test does not identify the cause of the 73-day astrometric fit.
- **π Mensae:** A large, correctly phased signal is recovered after allowing the astrometric sign ambiguity. This is a positive control on a known system, not a joint orbit fit or a precision comparison of the two amplitudes.
- **Other tests:** HD 109200's nominal 16.1 km/s dark-companion orbit disagrees with 351 night bins of YARARA HARPS reductions (YV2 fixed-shape K = +0.086 ± 0.205 m/s); the DRS, YV1 and YV2 reductions reuse the same spectra. BD−17 400 spans only five ESPRESSO nights, but its 6.95 m/s span does not support the nominal 21.4 km/s orbit. BD+11 4561 varies by tens of km/s with a Gaia mass function giving 77–119 Jupiter masses minimum for a 0.5–1 solar-mass primary, not planet-scale. Other systems with large programme offsets or insufficient QC-passing visits were not decisive.

## Reproducibility and limits

Only ESPRESSO `qc=1` rows with finite positive formal errors were used. Consecutive same-day measurements were reduced to one weighted velocity per half-integer BJD day per configuration, retaining the best quoted single-observation precision rather than treating intra-night errors as independent. Offsets are fit separately by ESPRESSO programme/instrument and, for [ESO HARPS](https://www.eso.org/qi/catalog/show/416), era and mask as applicable. Conditional errors add a white jitter floor (ESPRESSO 3 m/s for HD 172051 and π Men, 8 m/s for HD 21520; HARPS 2 m/s for HD 172051 and 3 m/s for HD 52265). A Gaia photocentre orbit predicts an RV curve only under the assumption that the measured light is effectively from the star with the measured ground-based velocity.

As-downloaded analysis inputs and exact query receipts (`runs/espresso-gaia-20261208-RPnwM5`) · [Primary RV fits](inventory.jsonl#L177) · [Expanded RV fits](inventory.jsonl#L176) · Inventory verifier (`inventory_espresso_gaia.py`) · Velocity fitting code (`check_espresso_gaia.py`). The archived query receipts are immutable. Both velocity-fit commands and the inventory verifier need an output directory without previous outputs when repeating the run. No outreach.
