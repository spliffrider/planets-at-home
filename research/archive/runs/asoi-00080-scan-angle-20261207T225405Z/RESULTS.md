# Gaia-ASOI-00080 — bright-neighbour scan-angle test

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

The five-block astrometric result survives. The forward prediction is fragile. Removing scans for which BD+63 354 A lies near a detector axis does not erase the predictive advantage of the Keplerian model in Gaia's existing data. The experiment does not show that the remaining transits are contamination-free or that the signal is planetary. Keep on the watchlist; no outreach.

## What geometry can tell us

Using the epoch astrometry tangent point for B (Gaia 515708925243187072) and Gaia DR4 J2017.5 position for A (515708925243186560), A is 6.119 arcsec east and 8.191 arcsec north (10.224 arcsec total). A is G=9.24, B G=10.53. Their DR3 relative proper motion is ~1.5 mas/yr, negligible for these cuts. The [bright-source astrometric windows](https://gea.esac.esa.int/archive/documentation/GDR4/Introduction/chap_cu0int/cu0int_sec_mission/cu0int_ssec_spacecraft_intro.html) are usually ~1.06 × 2.12 arcsec. The [archived CCD projections](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu3ast/sec_cu3ast_epoch_data/ssec_cu3ast_epoch_image.html) put A's core at least about 8.61 arcsec from the nearest window footprint (169 transits, 1,498 available AF windows). None of the 169 transits have Gaia's blended or multi-peak flags; no selected CCD has the non-target-masked or odd-background flag.

Gaia has known [scan-dependent effects](https://doi.org/10.1051/0004-6361/202245353) and [diffraction-spike artefacts](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu3pre/sec_cu3pre_cal/ssec_cu3pre_cal_dipd.html). A core outside a window does not imply zero flux inside it. Rank by geometry, not residuals. The actual-window cut removes any transit for which A projects into an AL or AC extension of at least one archived AF sample envelope (including shear, tested conservatively against the enclosing rectangle). The nominal-window cut uses half-widths of 0.53 arcsec AL and 1.06 arcsec AC. The 10° and 15° cuts remove transits with A within that angle of either detector axis, in either direction. The 10° cut includes all nine transits identified by actual window geometry. These are stress tests of axis-aligned leakage, not a reconstruction of actual per-transit contamination.

## Refit on fixed time blocks

Same aggregation, colour term, 25 µas error floor and 20–5,000 day free period search as the [previous holdout](../heart-holdout-20261207T213157Z/RESULTS.md). Preserve original visit assignments and time blocks within each CCD selection. Train afresh on the other four time blocks, withholding excluded transits from both training and scoring. RMS is pooled over retained held-out transits, in µas.

| Selection | Retained | No orbit | Keplerian | Blocks improved |
|---|---:|---:|---:|---:|
| Original | 169 | 114.2 | 50.2 | 5/5 |
| Actual window geometry | 160 | 118.4 | 51.8 | 5/5 |
| Nominal window geometry | 159 | 116.6 | 52.0 | 5/5 |
| 10° guard band | 151 | 119.9 | 53.8 | 5/5 |
| 15° guard band | 132 | 128.5 | 59.8 | 5/5 |
| Stricter CCD flags, no geometry cut | 142 | 109.4 | 68.8 | 4/5 |
| Stricter CCD flags + 10° | 134 | 111.3 | 68.4 | 4/5 |
| Stricter CCD flags + 15° | 115 | 119.4 | 64.0 | 4/5 |

With the broad input and 10° cut, acceleration alone scores 104.5 µas and scan-angle harmonics alone 123.1 µas; the orbit plus scan-angle harmonics scores 53.9 µas. Full-series period and photocentre semimajor axis are nearly unchanged (1,496→1,497 d, 0.0931→0.0930 mas); these in-sample fits do not establish the true orbital elements. On those exact same 151 scoring transits the uncut model scored 116.9→48.2 µas, so the geometry cut did not make its orbital predictions more accurate.

Twenty-four seeded controls delete the same number of transits in each block (1, 12, 2, 3, 0) at random and refit the orbit. On the fixed 151 scoring transits, the geometry cut improves RMS by 55.1%, versus a 55.8% median over controls (44.2–66.4% range). Their median orbital RMS is 55.4 µas. Every scoring point is in the held-out block in all fits. These are comparison runs, not a p-value.

### Early-to-late prediction

The original broad run trained on the first three blocks and scored 196.1→150.4 µas on the last two. The 10° cut scores **195.2→191.7 µas** on the remaining late data, with an ~832-day training orbit at the eccentricity bound; the 15° cut picks a short-period alias and is slightly worse than no orbit. For 24 random deletions with identical training counts in each block and scored on the same 57 late transits as the 10° cut, median RMS improvement is 4.5% and ranges from −12.8% to +30.4%; the 10° geometry cut's 1.8% lies inside that wide range. Future orbital phase is not established.

A separate fit to A's Gaia DR4 time series (167 usable transits) gives 40.7→42.6 µas with a free orbit, improving only one of five blocks. That's not evidence for the same wobble in A, but it does not exclude leakage that affects only B.

## Analysis record

[Orbit fits](inventory.jsonl#L12), [stricter flag fits](inventory.jsonl#L14), [A comparison](inventory.jsonl#L4), [transit masks and out-of-fold residuals](inventory.jsonl#L11), [actual window audit](inventory.jsonl#L15), [window-selected fits](inventory.jsonl#L8), [block-matched controls](inventory.jsonl#L9), [forward controls](inventory.jsonl#L10). Archive downloads are unchanged; A epoch astrometry and B epoch images have UTC query receipts in this folder.

Original analysis sequence · `check_00080_scan_angle.py` with this run path and --controls 24; use --selection quality and --selection A separately. `check_00080_windows.py` joins the epoch-image windows to the run's broad audit CSV by transit ID. Then pass --extra-checks --controls 24 to the scan-angle script for the actual-footprint rerun and forecast controls. Existing outputs are not overwritten. Environment: NumPy 2.5.4, SciPy 1.18.1, Astropy 8.0.2.
