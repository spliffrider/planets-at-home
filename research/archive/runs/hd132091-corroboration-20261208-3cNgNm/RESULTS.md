# HD 132091 photometry and a search for lighter Gaia companions

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **No newly verified planet.** Simple brightness/colour effects do not account for HD 132091's tentative long-period displacement. TESS does not add a coherent eclipse clock, and no new precise velocities were found. A separate low-photocentre-mass search returned three exact sources not in the earlier off-list sample; none is corroborated by the available spectroscopy.

## HD 132091: brightness, colour and eclipses

- **Gaia same-transit test.** Exact-ID public EpochPhotometry partitions returned 159 rows for each of the G and BP/RP selections. The G measurement matches all 128 strict astrometric transits by transit ID and time. 107 transits across 47 visits have usable G and BP−RP. Added brightness and colour terms with scan direction and the astrometric chromaticity factor. The binary and long orbit use fixed catalogue periods, phases and eccentricities, with position, motion, parallax, projected orbit amplitudes and nuisance coefficients all fitted on training visits only. Comparison uses the same held-out measurements for all models, and is conditional on the catalogue shapes.

| Model on the 107 common transits | Pooled error on five held-out visit blocks | Error on last two blocks predicted from early visits |
|---|---:|---:|
| Binary, position, proper motion, parallax and scan terms | 145.9 µas | 126.6 µas |
| Add photometric terms | 163.3 µas | 129.8 µas |
| Add long orbit | 45.2 µas | 47.7 µas |
| Add both long orbit and photometric terms | 46.6 µas | 48.0 µas |

This disfavours the specific linear model in which changing brightness or colour shifts the light centroid. It does not exclude constant-light blending, an unresolved star, or nonlinear calibration artefacts. The different Gaia extraction windows are another reason not to generalize this result.

- **TESS: exact TIC 229872092.** MAST returned products from three reductions (SPOC, TESS-SPOC and QLP) across sectors 24, 50, 51 and 77. All nine FITS headers were identity- and time-scale checked. The joint search uses one reduction per sector, 4,143 quality-zero points binned to 20 minutes, with per-sector normalization. Training on 24/50/51 within five formal period errors of the spectroscopic period finds a 0.339-ppt dip; the same phase in the held-out sector 77 is only 0.079 ppt. The half-period test gives +0.214 ppt in training and −0.080 ppt in the final sector. These are exploratory point estimates, not sensitivity limits or a claim that the known binary must eclipse. Its nominal Gaia inclination is about 62°, and the tentative outer orbit is also far from edge-on. A lack of eclipses does not directly test the existence of the 692-day orbit.
- **Spectra:** verified empty [HERMES](https://mercatorvo.ster.kuleuven.be/tableinfo/hermes.data) responses to public 30″ searches for HD 132091 and Ross 196. ELODIE returned 403; ordinary Gaia photometry DataLink returned resets before retrieval through the public partitions. The TESS eclipsing-binary catalogue request timed out; the TESS FITS analysis above is independent of that unavailable query.

The [previous broader astrometry and RV tests](../multi-orbits-20261208-R5dsM9/RESULTS.md) still govern the ranking: competing short-period fits, flagged formal covariance, inconclusive RV and a conditional dark-companion mass around 20 Jupiter masses. The photometry removes one simple explanation from consideration; it does not resolve those limitations.

## Lighter single-orbit screen

Retrieved 116 main-table orbital rows for 104 distinct sources in three nonempty and one empty source-ID partitions. None approached the 100-row cap per partition. The sample requires NSS parallax above 8 mas, period 10–1,600 days, positive period error below 10%, eccentricity below 0.82, angular semimajor axis at least 0.04 mas and above five formal errors, no published orbit quality flags, and a one-solar-mass dark-companion proxy under 5 Jupiter masses. One stricter joined supplementary query returned zero; the same joined main-table query timed out, so the main sample covers the different, partitioned NSS-only selection. Do not equate this with all Gaia planets or a galaxy-wide completeness statement.

Exact-ID joins returned candidate rows for 100 of the 104 sources. Four lacked candidate rows; each has a unique probable DR3 bridge and an exact SIMBAD identification. LSPM J1031+5521 was already in our earlier outside-list sample; the other three were not. Small-box NASA confirmed-planet, HARPS and CARMENES searches and parsed HERMES responses were empty for all four. This is coverage of those archives, not evidence that no other observations or literature exist. Gaia's mass table allows heavier luminous companions for all four. The quoted dark masses below use each archive primary mass and the exact Kepler mass function, not the one-solar-mass screening proxy.

| Star | Orbit period | Dark mass if real | Predicted K | Gaia K fitted to fixed shape, excluding RV-flagged outliers |
|---|---:|---:|---:|---:|
| LP 525-63 | 1,568 d | 2.52 Mjup | 72 m/s | +489 ± 786 m/s (22 visits) |
| LP 151-15 | 873 d | 1.59 Mjup | 76 m/s | −58,708 ± 5,753 m/s (10 visits; contaminated or otherwise not explained by this model) |
| SIPS J2104-6457 | 1,019 d | 1.17 Mjup | 34 m/s | +4,323 ± 1,662 m/s (29 visits; excess scatter) |
| LSPM J1031+5521 | 1,198 d | 2.04 Mjup | 48 m/s | −19 ± 597 m/s (39 visits) |

For [Gaia RVS](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_parameters_single.html), require finite valid single-lined velocities and show both with and without the documented RV-outlier codes; a CCF-height-only flag is not an RV-outlier flag. Visits use weighted means with the best single-transit quoted uncertainty retained, plus 100 m/s white scatter in the table. Fit one velocity zero point and signed K at the nominal period, eccentricity and phase; the sign of a photocentre-derived template is ambiguous. These conditional formal errors do not capture underestimated uncertainties, photometric contamination or spectra assigned to the wrong velocity peak. The large fitted amplitudes on LP 151-15 and SIPS J2104-6457 are not planet amplitudes or evidence for new coherent orbital fits. Downgrade LP 151-15 pending better independent spectra. LP 525-63 remains a lighter lead to test, not a discovery.

The existing [LSPM J1031+5521 epoch holdout](../doppler-signal-first-20261208/inventory.jsonl#L63) barely improves on the pure scan-angle baseline (154.4 → 153.0 µas, with the early forecasts often worse). The three new stars had no verified astrometric epochs from this pass's VOTable requests; catalogue diagnostics are not a substitute for refitting those raw data. The [Gaia spurious-signal diagnostics](inventory.jsonl#L146) indicate circular peaks near the quoted periods for SIPS J2104-6457 and LP 151-15, but reuse the same Gaia positions.

## Analysis record

Queries and receipts generator (`query_hunt_corroboration.py`) · [same-visit results](inventory.jsonl#L186) · [TESS search and held-out sector](inventory.jsonl#L187) · photometry code (`check_hd132091_photometry.py`) · [RV results](inventory.jsonl#L137) · velocity code (`check_light_rv_leads.py`). Gaia observations and catalogue products are from ESA and Gaia DPAC; TESS products are from MAST. No emails or observation requests.
