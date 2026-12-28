# Heart field: Gaia DR4 astrometric holdout screen

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

7 December 2026 (CET). Eight other non-rejected astrometric candidates from the original 3° cone, not just the FITS footprint. Transit-only and RV-only catalogue entries were not given an astrometric planet test. Gaia-ASOI-00976 remains on the watchlist; no outreach, observing request or claim of a discovery.

## Results

RMS is the scatter on withheld Gaia transits (µas, lower is better). Each orbit is fitted from scratch to the other four time blocks, with no supplied catalogue period, orientation or phase. The no-orbit baseline includes standard single-star astrometry and a colour term. Visits less than or equal to one day apart are not split between blocks. `broad` is the same 20–5,000-day search and 25 µas floor used for 00976. `quality` applies the stricter CCD flags and within-transit clipping. `longer` is a sensitivity run above 200 days with a 40 µas floor; it is **not** a meaningful direct test of the catalogue's 72-day orbit for 01350. RMS pools all held-out transits, not equally weighted blocks.

| ASOI | In Heart frame | Transits | Broad: no orbit → orbit | Blocks improved | Stricter AF: no orbit → orbit | Interpretation |
|---|---|---:|---:|---:|---:|---|
| 00080 | No | 169 | 114.2 → 50.2 | 5/5 | 109.4 → 68.8 | Best planet-mass lead in this screen; timing remains uncertain |
| 00107 | No | 189 | 59.1 → 44.8 | 5/5 | 61.2 → 62.5 | Sensitive to CCD cuts; no well-determined companion mass |
| 01232 | Yes | 128 | 256.3 → 169.9 | 4/5 | 259.3 → 152.7 | Orbital structure, but mass bracket is broad and starts above typical planetary masses |
| 01289 | No | 134 | 152.8 → 71.9 | 5/5 | 155.7 → 69.1 | Stronger orbital lead, but not a clean planet-mass candidate |
| 01314 | No | 139 | 111.1 → 101.0 | 3/5 | 109.5 → 95.9 | Simpler acceleration fit beats the orbit: 72.9 µas in the broad test |
| 01350 | No | 162 | 51.6 → 59.5 | 1/5 | 54.5 → 62.7 | Does not pass this screen |
| 07168 | Yes | 140 | 98.3 → 106.5 | 2/5 | 101.3 → 137.4 | Acceleration wins (47.3 µas); catalogue mass ~32 Jupiter masses |
| 07774 | Yes | 99 | 528.5 → 168.5 | 5/5 | 522.6 → 125.8 | Strong motion; separate 16.93-day, 6.05 km/s Gaia single-lined spectroscopic solution, not a confirmation of the ~1,577-day signal |
| 00976 (prior, watchlist) | No | 153 | 44.2 → 51.3 | 1/5 | 46.5 → 48.9 | Not promoted |

## Why 00080 moves to the top of the planet shortlist

Gaia-ASOI-00080 (`515708925243187072`, G=10.53) sits 2.81° from the field centre, outside the Heart stack. The broad test uses 1,494 accepted CCD observations in 169 transits across 53 visit groups. It improves pooled prediction RMS by 56%, wins each broad block, and still wins four of five on stricter CCD selection. The orbital fit beats quadratic acceleration (92.1 µas), scan-angle harmonics alone (117.3 µas), and cubic motion/jerk (266.2 µas); including scan-angle harmonics alongside the orbit still beats the no-orbit baseline (54.3 µas). The main Gaia source row adopts a `JerkColour` solution, so this competing explanation matters; this comparison fits the polynomial terms afresh and is not a reproduction of Gaia's model selection.

The 20–5,000 d training fits returned periods of 1,429–1,776 d. The full-series refit gives ~1,496 d vs Gaia's 1,778 ± 419 d. In the chronological check (train on first three blocks, forecast the last two), the broad-search orbit improves RMS from 196.1 to 150.4 µas but picks ~1,005 d; the stricter AF data prefer an alias near 61 d and the longer-period sensitivity run picks ~906 d. This supports a repeatable departure from simple motion on the available scans, **not** a reliable RV calendar. Gaia's mass-table solution corresponds to ~1.20 Jupiter masses (catalogue lower/upper estimates ~1.06–1.33) under a dark-companion model, and the published orbit would imply an RV semi-amplitude of roughly 29 m/s if that interpretation is valid. These are not measurements of companion mass or RV variation independent of the astrometric model. The public Gaia cone has a much fainter neighbour at 3.91″ (G=17.86); this is not a veto, but check for contamination or unresolved multiplicity before taking the orbit literally.

The other strong improvers are useful comparison systems. For 01289 the lowest archived mass bound is about 23 Jupiter masses, with a much higher allowed upper bound; for 01232 it is about 18. For 07774, the short-period RV solution and broad/stricter holdout improvements show why predictive astrometry alone is not enough to label a system planetary. The 00107 result weakens under stricter data cuts and does not beat no-orbit in the broad forward-only check (86.2 vs 79.5 µas).

## Reproduce and interpret

The screen uses the [same Gaia DR4 epoch astrometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_astrometry.html), not an independent instrument. Chronological training subsets have less than the full baseline. Five overlapping training fits are not five independent detections. No blind multiple-testing confidence or completeness estimate is made; the sample was preselected by Gaia. The [Gaia mass methodology](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu4nss/sec_cu4nss_masses/ssec_cu4nss_masses_intro.html) and the [candidate catalogue](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_performance_verification/ssec_dm_gaia_exoplanet_candidates.html) distinguish model-derived masses and candidate selection from confirmation.

The original `screen_heart_candidates.py` procedure saved Gaia TAP and DataLink receipts and public products. Its fitting stage used NumPy 2.5.4, SciPy 1.18.1 and Astropy 8.0.2. `--sensitivity quality` and `--sensitivity longer` produce distinct JSONs. `--sensitivity jerk --only 00080 00107 07168` adds a cubic-motion competitor for the three systems with a main catalogue acceleration origin. JSONs retain time spans, per-fold fitted elements and RMS/χ². No original data were overwritten.

Next from home: check independent ground-based spectroscopy and the light curve for 00080, then revisit the joint orbital interpretation. Do not schedule spectroscopy from the current extrapolation.
