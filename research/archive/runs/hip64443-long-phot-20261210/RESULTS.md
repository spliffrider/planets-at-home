# HIP 64443: brightness changes do not replace the astrometric orbit

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **Same-transit Gaia brightness adds no predictive value to the 840-day astrometric orbit.** This rules against a simple brightness-linked explanation, not all kinds of activity or an unresolved stellar binary. No new planet confirmed.

## The multi-year test

The [Gaia epoch photometry DataLink](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_photometry/ssec_dm_epoch_photometry.html) requests timed out. The [public ESA Parquet release](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_archive/sec_cu9arch_changes_compared_with_previous_version/ssec_cu9arch_bulk_download.html) yielded 77 G-band transits for HIP 64443 and 92 for its brighter neighbour, HIP 64444. Require five contributing CCDs, group consecutive scans within one day, and use each visit's median G magnitude. HIP 64443's 36 visits span **1,962.5 days**. A fixed-period sine/cosine plus linear trend at the [joint fit's 839.684-day period](../hip64443-joint-20261210/RESULTS.md) gives **0.43 millimagnitude** semi-amplitude against **1.13 millimagnitude** robust visit scatter. A 6,000-draw visit-sign residual replay gives a **1.12 millimagnitude** descriptive amplitude envelope (fitted vector norm plus the 95th percentile of replay vector errors). This is conditional on the sinusoid, the residual resampling scheme, and the recovered G-band transits. It is not a calibrated limit on all kinds of variability.

Match exact source and transit IDs to the independently extracted astrometry. All **61 strict astrometric scans in 31 visits** have corresponding G photometry. Compare models on five contiguous, disjoint visit blocks. The normal position/proper motion/parallax/colour baseline gives **87.91 µas** held-out RMS. With one same-scan brightness term it gives **87.85 µas**; with Gaia's catalogue orbit shape it gives **37.44 µas**; with both it gives **38.45 µas**. The orbit shape is fixed using catalogue parameters estimated partly from the held-out data, so this is a comparison of the added predictors, not a fully blind orbit detection. On the brighter star, the same test likewise strongly prefers its own established stellar orbit to a brightness term. [Photometry](inventory.jsonl#L4) · [exact-match fits](inventory.jsonl#L20) · [bulk retrieval receipt](inventory.jsonl#L37).

## Independent photometry and limits

- [TESS pixels](https://mast.stsci.edu/tesscut/docs/getting_started.html) from sectors 10, 37, 101 and 102 produce different leading short-period peaks. The ~31″ pair is separated by only ~1.5 TESS pixels. Distinct weighted apertures show correlations of −0.57 to −1.00, consistent with substantial flux redistribution. Sector 102's strongest apparent faint-aperture cycle is near 13 days, not reproduced in the other faint-aperture sectors. There is no secure stellar rotation period from this extraction, and separate ~25-day sectors cannot establish the 840-day brightness behaviour. [Aperture audit](inventory.jsonl#L39).
- The [ASAS-SN precomputed source list](https://asas-sn.osu.edu/photometry) has no entry within 10″ of either star in these cones. The nearest entries are 57.6″ and 45.1″ away, respectively; none is adopted. This is coverage of the queried list, not proof there are no ASAS-SN images of the pair.

**Decision:** simple changes in total visible light do not account for the candidate's wobble in this test. Constant-light line blending and activity primarily visible in line profiles still survive, and the [CFHT mirror did not establish independent spectroscopy](../cfht-mirror-candidates-20261210/RESULTS.md). Keep HIP 64443 on the list; it is not confirmed or a previously unlisted discovery. No outreach.

Original analysis sequence · archive requests (`query_hip64443_long_phot.py`), Parquet extraction (`extract_gaia_auxiliary.py`) and time-series tests (`check_hip64443_long_phot.py`) in a fresh directory.
