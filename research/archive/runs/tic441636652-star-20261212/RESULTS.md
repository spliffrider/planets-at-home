# TIC 441636652: stellar parameters, aliases and velocity coverage

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **Gaia reports one combined velocity but no usable individual velocities.** No phase test, scatter estimate or companion mass follows from that number. The stellar radius is approximately 1.16 solar under the single-star interpretation.

## Identity, reuse and question

The [subthreshold screen](../gaia-ep-subthreshold-20261212/RESULTS.md) found a 3.972 d signal in TESS sectors 20, 26, 40 → 47 and checked later images, candidate lists and neighbours. [Gaia G epochs](../gaia-ep-edge-gaia-20261212/RESULTS.md) have only one ambiguous primary fade. This run uses the exact TIC, DR3 and DR4 identification, not new light curves. It does not repeat the prior failed SIMBAD cones, classify ZTF photometry, or fit the transit. Checked the project log, targets, reports and inventories and the newer live material for the identifiers and aliases. **New question:** what stellar scale applies if the catalogue star is the host, and can released velocities test a stellar companion?

- [TIC v8.2](inventory.jsonl#L34) matches TIC **441636652**, Gaia DR2 **1137605346288223104**, UCAC4 **837-009670**, APASS **60872485**, 2MASS **J08162455+7712290**, WISEA **J081624.58+771229.1**. [DR3–2MASS](inventory.jsonl#L35) and [DR3–AllWISE](inventory.jsonl#L37) independently link the identifiers, not additional observations. The same numeric Gaia ID in DR3 and DR4 is backed by the [prior neighbourhood association](../gaia-ep-subthreshold-20261212/inventory.jsonl#L653), separation 0.0184″.
- [DR4 source](inventory.jsonl#L28): G 14.891, parallax 0.75483 ± 0.01294 mas as published, RUWE 1.00065. The prior [field query](../gaia-ep-subthreshold-20261212/inventory.jsonl#L409) already included some of these columns; the full row adds uncertainty and RV provenance. No exact [main NSS](inventory.jsonl#L23) or [supplementary NSS](inventory.jsonl#L20) two-body orbit. This does not exclude binarity.

## Model-dependent stellar scale

| Input | Temperature (K) | log g | Mass (solar) | Radius (solar) |
|---|---:|---:|---:|---:|
| TIC v8.2 | 5781 ± 122 | 4.327 | 1.040 | 1.159 |
| [Gaia DR3 GSP-Phot + FLAME](inventory.jsonl#L2) | 5710 | 4.319 | 0.949 | 1.189 |
| [Gaia DR4 GSP-Phot + FLAME](inventory.jsonl#L40) | 5951 | 4.360 | 1.142 | 1.157 |

Gaia temperature and gravity are from GSP-Phot, mass and radius from FLAME. DR4 GSP-Phot separately gives 1.138 solar masses, 1.162 solar radii, [M/H] +0.289 and 1248 pc. DR4 FLAME lists mass 1.106–1.180, radius 1.128–1.183, central density ratio M/R³ = 0.736 solar. Flag **1010** includes an uncertainty caution (third digit); stellar evolution modelling does not resolve a binary. See [ESA FLAME flags and caveats](https://gea.esac.esa.int/archive/documentation/GDR4/Data_analysis/chap_cu8par/sec_cu8par_apsis/ssec_cu8par_apsis_flame.html). The same observations inform several of these estimates, including Gaia data shared across releases. Do not combine as independent measurements or ignore the mass spread.

## Radial velocities

- [DR3 source](inventory.jsonl#L31): no radial velocity. [DR4 all_source_rvs](inventory.jsonl#L25): valid single-star combined RV **−30.897 ± 2.752 km/s**, method 2, 57 transits of 62 total, 8 deblended, 45 visibility periods. This is the same value copied to gaia_source. The scatter, robust scatter and amplitude columns are empty. The quoted error is **not** per-visit scatter or an orbital upper limit. [ESA processing overview](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu6spe/sec_cu6spe_intro/ssec_cu6spe_overview.html).
- [DataLink receipt](inventory.jsonl#L11) · [57 transit IDs and digest](inventory.jsonl#L9) · [epoch parameter file](inventory.jsonl#L10). All 57 distinct rows match the exact ID, all 57 have invalid RV flags with reason 2048 and no RV or RV error. [ESA epoch table, bit 11](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_parameters_single.html): the pipeline does not calculate individual RVs above external apparent G_RVS 14 mag; here **14.163**. These are the underlying transit records, not another survey. No epoch spectra or large partitions requested.
- No exact-ID rows in APOGEE [DR17](inventory.jsonl#L6) or [DR19](inventory.jsonl#L8) or LAMOST DR12 [low](inventory.jsonl#L15) and [medium](inventory.jsonl#L17) resolution. No public [Keck HIRES](inventory.jsonl#L12) or [NEID L2](inventory.jsonl#L18) pointings returned within 10″. Different ID links, pointing offsets or other releases could change coverage. These empty queries are not a velocity non-detection.

Script (`query_tic441636652_star.py`): run with a fresh output directory, then repeat with `--mode retry` for the failed exact queries only, `--mode epochs` for the small DataLink table, and `--mode audit` for offline verification of this run. Four initial Gaia timeouts and one overloaded-service response recovered on retry. Original receipts retained. No outreach.
