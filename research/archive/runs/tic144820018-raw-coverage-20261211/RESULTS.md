# TIC 144820018: a second VISTA visit in the predicted dip

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

11 December 2026. **Three public raw (K_s) exposures on 18 February 2021 actually contain the target during the predicted dip.** This is a new observing epoch beyond the 2018 visit in the released products. Poor seeing and reduction sensitivity prevent a measurement at the 1% optical depth, a host assignment, or a planet confirmation.

## Identify actual detector coverage before measuring

Fix the Gaia/TESS ephemeris at 3.910760902 d / 2458520.704831022 BJD(TDB) and the nominal ±1.58 h primary window. Query the [ESO raw archive](https://archive.eso.org/cms/eso-data/programmatic-access.html) for raw VIRCAM science pointings near the position and within a generous ±4.3 h metadata prefilter. Eight time slices return CSVs on the first attempt; two failed slices return valid zero-row replies when repeated with a rectangular footprint enclosing the original 0.81° circle. The successful queries return 108 potentially relevant pointing rows on four dates. Recompute times at mid-exposure in BJD(TDB). All selected pointing rows on 20 March and 1 April 2022 are outside ±1.58 h and were not treated as in-transit images. The 24 candidate rows on 18 February 2021 are not present in the covering Phase 3 products; the latest comparison still returns the earlier 85 released image products (77 VIRCAM and eight OmegaCAM).

Download the [full FITS header sets](https://archive.eso.org/wdb/help/eso/eso_archive_help.html) for all 24 exposures in 2021 and the 36 associated raw exposures in the known November 2018 visit. Independently validate the primary frame ID and 16 extensions per header. Use the individual [VIRCAM raw detector WCS](https://www.eso.org/observing/dfo/quality/VIRCAM/qc/std_qc1.html), not the distance from the telescope axis or the field label. In 2018 the WCS detects the six expected H, J and (K_s) exposures on chip 12. On the new 2021 date, exactly three have a valid target coordinate more than 20 pixels from an edge, at 269–355 pixels from the nearest edge. Three of the other raw header sets have no finite inversion at the target, and are not assumed to be positive coverage. All three positive 2021 cases are confirmed from the actual raw images. [Geometry audit](inventory.jsonl#L192) · [times and baseline selections](inventory.jsonl#L140).

| Date and UTC raw exposure start | Chip | Offset from predicted centre |
|---|---:|---:|
| 2021-02-18 06:28:59.350 | 9 | +0.582 h |
| 2021-02-18 06:46:41.970 | 12 | +0.877 h |
| 2021-02-18 06:46:55.988 | 12 | +0.881 h |

All three are separate 4 s integrations, but sample **one dip**, not three independent dip epochs. The first is a different detector/pointing with no matched baseline in this experiment. The last two land on the same dither footprints as the November 2018 (K_s) exposures (−0.800 h and −0.796 h).

## Does dimming repeat at the known clock?

Retrieve the raw files for all five selected in-window (K_s) integrations and eight matched out-of-window controls on four nights. Validate the original FITS IDs, filter, exposure, chip, and SHA-256 receipts before any measurements. Estimate and verify a local astrometric shift using Gaia comparison stars, with shifted-field checks; no target or transit measurements choose the registration. Use a relative local 2-D Moffat profile fit (shared profile, freely fitted stellar profile, or shared profile with the 1.8-pixel core excluded). Fit a local planar background and account for resolved-neighbour light in the target stamp. Compare the two chip-12 dither positions independently against their own baseline, use up to 16 magnitude-matched comparison stars, and withhold each off-window calendar night in turn. These are exploratory **raw-pixel** measurements, not a fully calibrated reduction with dark, linearity and flat-field products.

The 2021 exposures are markedly worse than 2018. ESO's ambient seeing is **1.87″** for both chip-12 frames and **2.43″** for chip 9, versus **0.42″** for the selected 2018 pair. The strict comparison already drops the 2021 frames: the chip-12 frames have too few high-confidence registration matches under the nominal cut and chip 9 too few PSF stars. A looser diagnostic yields seven and nine local matches on chip 12 and sees the target in both frames; neither method reaches percent-level differential stability. The target's apparent mean 2021 losses by method are **−45.7, +18.0, and −0.8 mmag**, respectively, with same-night comparison scatter **65, 208, and 66 mmag**. The previously seen ~1% optical dip would be just 10.9 mmag. Partly overlapping stellar profiles, the changing shape/sky and reference-night residuals prevent a useful constraint, including for the known 3.41″ western star. The original processed 2018 result is not supplanted by the raw control, and these data neither confirm nor exclude a ~1% IR event. [Strict photometry](inventory.jsonl#L142) · [diagnostic photometry](inventory.jsonl#L141).

## Other archive checks

- The [HEASARC Swift log](https://heasarc.gsfc.nasa.gov/w3browse/all/swiftuvlog.html) contains five U-band pointing/configuration intervals in the checked cone, with the closest phase interval beginning more than 8.7 h from dip centre. The one [XMM master-log](https://heasarc.gsfc.nasa.gov/W3Browse/all/xmmmaster.html) visit with optical-monitor activity in the checked cone is also well outside all dip windows. These are pointing/cone checks, not a claim that the target falls on every detector; off-phase observations were not interpreted as light-curve points. Both cone services return comparison-region rows. [Time windows](inventory.jsonl#L177).
- The [Fink/Rubin alert search](https://doc.lsst.fink-broker.org/services/api/conesearch/) returns zero public alert objects within 12″ and within the larger 180″ control field centred on the target. The public documentation's example coordinate returns an alert via the same simplified query. This measures alert availability only: an ordinary ~1% dip need not trigger an alert, and the result says nothing about unpublished or non-alert images.

The acquisition and detector checks used the archive script (`query_144820018_new_footprints.py`) and the raw photometry script (`check_144820018_raw_ks.py`). No outreach or observing requests. TIC 144820018 remains a leading off-list transit candidate, not a confirmed planet.
