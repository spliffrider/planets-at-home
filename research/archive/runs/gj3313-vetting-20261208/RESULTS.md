# Gaia DR4 epoch velocities for five targets — 8 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No new planet verified.** Gaia did take velocities across almost a full cycle of GJ 3313, but those velocities cannot separate the proposed planet-like wobble from a constant velocity. The same test does not decisively recover the known Gaia-4 b, a useful demonstration of the sensitivity of this particular data product.

## Data recovered

ESA's ordinary epoch DataLink returned connection resets or timeouts even for the positive control. The separate [Gaia public bulk archive](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_archive/sec_cu9arch_changes_compared_with_previous_version/ssec_cu9arch_bulk_download.html) did deliver the single-lined epoch spectroscopy. We used the HEALPix region encoded in each exact DR4 ID, the published partition-size index, Parquet source-ID row group ranges, and exact integer ID filters. Extractor (`extract_gaia_rvs_parquet.py`), per-target receipts and the extracted observation tables are retained here. The ordinary epoch *astrometry* (position time series) is a separate product, not in that public bulk repository; this does not newly recover or fit position scans for Wolf 140 or GJ 3313.

## Fixed-template test

Use the [Gaia RVS validity flags and observed time definition](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_parameters_single.html), converting the absolute barycentric TCB times to TDB. Use the published per-transit velocity, without double-applying the velocity corrections. For the primary analysis bin successive transits separated by no more than one day and assign their mean no smaller a formal uncertainty than the best exposure. Test both angular-node signs, with the published astrometric period, epoch, eccentricity, and argument fixed. Fit only RV zero point and signed amplitude; additional independent 100 and 250 m/s noise-floor checks are saved. The listed ± error is conditional on the catalogue shape and formal uncertainty; does not propagate astrometric orbital uncertainty. Gaia RVS is a separate observable from the astrometric wobble, but not a separate observatory.

| Target | Valid transits / grouped visits | Visit span (d) | K if dark (m/s) | Fitted signed K ± formal σ (m/s) |
|---|---:|---:|---:|---:|
| GJ 3313 | 21 / 18 | 1,815 | 157 | −130 ± 232 |
| Wolf 140 | 23 / 18 | 1,863 | 231 | −57 ± 376 |
| Gaia-ASOI-00080 | 57 / 28 | 1,851 | 29 | +70 ± 198 |
| Gaia-ASOI-00976 | 55 / 28 | 1,820 | 93 | +812 ± 670 |
| Gaia-4 b (confirmed) | 63 / 39 | 1,953 | 347 | +649 ± 399 |

The sign identifies which node orientation fits better at fixed shape, not a negative physical speed. None of the four unconfirmed cases show a secure nonzero RV amplitude or exclude their predicted low amplitude. In particular 00976's nominally large fitted scale has only ~1.2σ formal support; it is not evidence that the actual wobble is stronger. [Gaia-4 b's ground-based confirmation](https://ntrs.nasa.gov/citations/20250005463) remains the evidentiary control; the Gaia RVS-only fit is not a substitute. See [fits and per-visit measurements](inventory.jsonl#L98) and analysis script (`check_gaia_rvs_epochs.py`).

## Other checks

No GJ 3313 exact ID/2MASS match in the downloaded Soubiran et al. RV-standard target table. The OHP web requests were refused and the ESO query timed out, so neither counts as an archive non-detection. The fixed nominal GJ 3313 planet interpretation remains an unverified lead, not a priority over a planet-sized signal with genuinely adequate RV data. No outreach.

## Wider independent-velocity screen

- Matched [the ground-based Gaia RV standards](https://arxiv.org/abs/1804.09370) to Gaia DR4. Used 4,813 target rows with coordinates at J2015.5, 30″ server-side cones, and a 1″ epoch-adjusted check, plus a separate retained-ID join verified against the positions (because numeric Gaia IDs alone are not proof of identity across releases). The retained-ID route gave 94 distinct sources with applicable DR4 orbits, of which 39 had no exact match in the Gaia exoplanet candidate table. The first large observation-table export is capped; candidate measurements are from exact-object queries.
- Matched 1,638 coordinate-bearing [LCES/HIRES stars](https://cdsarc.cds.unistra.fr/viz-bin/ReadMe/J/AJ/153/208?format=html) and 361 returned [CARMENES targets](https://dc.g-vo.org/tableinfo/carmenes.objects?alphaOrder=True) using 30″ server-side cones. Local 2″ screening accepted either the catalogue position or its J2000-assumed propagation as a shortlist; it is not a substitute for exact aliases and can miss high proper-motion stars. Found 122 HIRES and 9 CARMENES distinct matching Gaia sources, with 101 and 4 outside the candidate table respectively. No low-dark-mass proxy under 40 Jupiter masses among the four CARMENES outside-list matches under these cuts; absence here is not a survey sensitivity limit.
- **HD 204426 (HIP 105557)**: 24 exact [ELODIE and SOPHIE velocities](inventory.jsonl#L113) over 6,891 days do not support the nominal 93.43-day dark template, K≈1,330 m/s. The observed within-ELODIE range is 276 m/s versus the nominal 2,579 m/s on those dates; with separate template offsets and a 20 m/s floor, a slow drift (~36 m/s/yr) fits without adding any 93.43-day curve. This is not a determination of what causes the drift. The source catalogue times are rounded to whole Julian days, enough for this amplitude comparison but not for a precision ephemeris. [Fit](inventory.jsonl#L60) · reproduction script (`check_rv_standard_orbit.py`).
- **HD 83394**: 12 [corrected Keck/HIRES velocities](https://cdsarc.cds.unistra.fr/viz-bin/ReadMe/J/MNRAS/484/L8?format=html) over 2,397 days span 23.6 m/s versus 521 m/s predicted on the same dates for the nominal 70.59-day dark template. At a conservative 15 m/s floor the fitted signed K is −2.2 ± 6.2 m/s, versus 269 m/s predicted. Reject the nominal dark-template interpretation, not every possible smaller companion.
- **HD 109286**: 45 [published SOPHIE+ velocities](https://cdsarc.cds.unistra.fr/viz-bin/ReadMe/J/A%2BA/653/A78?format=html) span 214 m/s, well below the ~3,545 m/s span expected for the nominal 60.36-day Gaia fit. The already known planet is on a different 520-day orbit. **HD 137510** is a [previously reported ~798 d brown dwarf](https://arxiv.org/abs/astro-ph/0404584), not a new planet at ~804 d. **HD 68638** is a [previously classified spectroscopic binary](https://simbad.idia.ac.za/simbad/sim-id?Ident=%40451814&Name=HD++68638&submit=submit), not a clean low-mass candidate. [HD 83394 and HD 109286 fixed templates](inventory.jsonl#L92).

For all these exclusions the claim is specifically about the nominal dark-companion astrometric orbit. Neither the published candidate flag nor a template fit is a true planet/false-positive verdict by itself. We did not infer a new planet from the weak drift or from a lack of cross-matches.
