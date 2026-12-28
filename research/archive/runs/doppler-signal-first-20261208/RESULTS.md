# Ross 196, Wolf 140 and the Keck signal-first check — 8 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No new planet verified. Ross 196 is the strongest new candidate for follow-up in this pass.** Its independently refitted Gaia positions predict withheld visits at a stable period, but these data do not determine the companion's mass or rule out an unresolved stellar binary. The earlier GJ 3313 lead is downgraded: the positions show curvature, but the refitted Keplerian does not predict well overall.

## The astrometric test

ESA supplied [Gaia DR4 epoch astrometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_astrometry.html) for 17 exact sources: 12 earlier outside-list mass-proxy leads, Wolf 140, GJ 3313, and three Keck-list follow-up/control objects. Each delivery is a named raw ZIP with a request receipt; the broad analysis uses the same archived AL CCDs, ≥5 AGIS-used AF CCDs per retained transit, a 25 µas floor, and the same period-search range (20–5,000 d) for all objects. Every fit is independent of the catalogue's orbital starting period. Visits are grouped by a <1 d separation rule, and all transits in each held-out visit stay together. Five disjoint test blocks are not independent probability trials because their training data overlap. The forward cutoffs are also overlapping and are an additional forecasting test, not a significance test.

| Target | Usable transits / visits | No-orbit → Keplerian held-out RMS (µas) | Five-block recovered periods (days) | Forward cuts improved |
|---|---:|---:|---:|---:|
| Ross 196 / `2175799066014902912` | 88 / 52 | 277 → 60 | 537–540 | 6/6 |
| UCAC4 649-075098 / KIC 4581084 | 98 / 56 | 388 → 109 | 819–838 | 5/6 |
| Wolf 140 | 60 / 30 | 133 → 76 | 402.5–407.5 | 3/5 |
| PM J12226+6058A | 91 / 53 | 105 → 54 | 430–440 | 6/6 |
| `5434468784455885056` (near η Antliae) | 169 / 54 | 161 → 85 | 261–263 | 6/6 |
| GJ 3313 | 64 / 30 | 308 → 502 | 1,420–1,860 | 1/4 |

The named nearby A component PM J12226+6058A has a 2.78″ co-moving companion (similar parallax and proper motion), so it is not as clean a follow-up as these scores alone suggest. The η Antliae neighbour is ≈31″ from a brighter star with similar parallax and proper motion. Its astrometric improvement does not identify which companion architecture is present. One other case, HD 343752, is already classified `ORBITAL_SB2` in Gaia with a ~0.62-solar-mass secondary despite its deceptively low photocentre mass proxy.

### Ross 196 and the annual/scan-angle checks

- **Ross 196:** catalogue period 541.40 ±3.55 d and photocentre semimajor axis 0.407 mas. A strict AF subset and clipping leaves 78 transits in 47 visits; its no-orbit/Keplerian pooled RMS is **270/69 µas**. An exactly one-sidereal-year circular sky term plus ordinary parallax gives **276 µas**, and adding scan-angle harmonics to the Keplerian gives **81 µas**; the period remains **535–541 d** over the five strict holdouts with those terms. All six strict forward cutoffs also improve over the baseline without scan harmonics. The full-data unrestricted period is 538.98 d. These checks are stronger than an in-sample fit, but all still use one mission's astrometry. [Strict fit and control](inventory.jsonl#L19).
- **Wolf 140:** strict processing retains 60 transits but removes some AF CCDs. It gives **134/77 µas** no-orbit/Keplerian, **138 µas** with the strictly annual model, and **86 µas** with the Keplerian plus scan-angle terms. The latter recovers **405–412 d** across the blocks. This rejects the simple annual and simple scan-angle alternatives used, not all calibration artefacts. Several early forward-only fits remain poor and Gaia's [spurious-signal diagnostic](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_main_source_catalogue/ssec_dm_spurious_signal.html) reports scan-angle structure as well as a stable ≈403 d circular peak. This table is a catalogue of diagnostics, not a binary flag that rejects every included source. [Strict fit](inventory.jsonl#L28).
- **KIC 4581084:** strict processing and scan terms still give **126 µas** versus **367 µas** for the no-orbit baseline, with five block periods **816–838 d**. No Kepler Object of Interest row returned by the exact ID query. The attempted Kepler archive directory returned 403; we did not examine a Kepler light curve. [Strict fit](inventory.jsonl#L13).
- **Gaia-4 b, confirmed control:** strict AF gives **155/37 µas** no-orbit/Keplerian and **41 µas** for the Keplerian plus scan terms; latter periods 575–583 d across five blocks. External velocities established the planet independently. [Control diagnostics](inventory.jsonl#L1), [confirmation](https://ntrs.nasa.gov/citations/20250005463).

### Mass and spectroscopy limits

If the companions contribute negligible light, the catalogue central parameters imply **8.7 Jupiter masses / 329 m/s** (Ross 196), **7.5 Jupiter masses / 262 m/s** (KIC 4581084), and **4.4 Jupiter masses / 231 m/s** (Wolf 140). These are conditional values, not measurements of companion mass. The Gaia mass table permits a luminous stellar companion for all three and reports no unique `m2`. In Ross 196, **26 valid Gaia RVS transits (23 grouped visits)** give a conditional signed scale **+444 ±323 m/s**; this is not significant and [the wavelength calibration used an astrometric-motion correction](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu6spe/sec_cu6spe_procsteps/ssec_cu6spe_stamta.html). That correction uses the presumed motion to shift the wavelength grid, not to remove an actual orbital Doppler shift. It is an additional reason not to treat these RVS values as clean independent corroboration. KIC 4581084's RVS scale is **+283 ±526 m/s**. [RVS comparisons](inventory.jsonl#L151).

No matching HIRES or NEID rows in the checked 30″ cones for Ross 196, KIC 4581084 and two other targets; no Ross 196 or Wolf 140 TOI row by the exact TIC. The earlier five published precision-RV target-list checks give no counterpart within 30″ for Ross 196, KIC 4581084 or Wolf 140. This is coverage of specific archives only. Ross 196 has a resolved unrelated background source ~10″ away and other fainter objects; the 45″ Gaia cone does not exclude an unresolved pair. No confident NASA planet rows in the coordinate boxes for the twelve original shortlist targets. The APOGEE requests timed out for the first two; no negative conclusion from those failures.

## Independent Keck signal-first check

The [Butler et al. Keck survey](https://cdsarc.cds.unistra.fr/viz-bin/ReadMe/J/AJ/153/208?format=html) lists 357 periodic signals: 225 published, 60 candidate, 54 requiring confirmation, and 18 activity. The fresh ESA coordinate-upload queries timed out, so the previously completed survey-wide Gaia coordinate match supplied the control comparisons. It recovers same-period known systems including HD 10697 (1,077 d Keck, 1,090 d Gaia) and GJ 876 (61.03 d Keck, 60.76 d Gaia). For the non-published candidate labels, resolved 107 SIMBAD aliases / DR3 IDs and queried exact Gaia DR4 catalogue orbits. The official neighbourhood lookup supplied two differing probable DR4 IDs; extra lookup made separately. Nineteen NSS main rows for 12 sources had no new matching planet; no supplementary central row for the original 107 IDs. Known **HD 55696 b** and **HD 217850 b** are examples where a simple NASA ID-only join missed actual published systems; the literature and positional checks recover them. GJ 83.1 also already appears in the literature as TZ Ari/GJ 9066. [HD 55696 b](https://exoplanetarchive.ipac.caltech.edu/overview/HD55696) · [HD 217850 b](https://exoplanetarchive.ipac.caltech.edu/overview/HD%20217850). No independent archival signal with the required period, phase and planetary mass emerged from this pass.

## Analysis record

Broad held-out prediction script (`screen_uncatalogued_epochs.py`), annual and strict AF controls (`check_wolf140_annual.py`), raw Gaia RVS range extractor (`extract_gaia_rvs_parquet.py`), and the Keck signal query script (`crossmatch_doppler_signals.py`). The `*-holdouts.json` files preserve train/test sizes, periods and individual errors. No emails or observing requests.
