# Independent surveys and a two-source check for the strongest Gaia microlensing anomalies

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

11 December 2026. **No new planet confirmed.** A one-lens/two-background-star model improves the predictions for GaiaDR4-ULENS-0953 in all three geographic holdouts. Its geometry is not stable. Independent Las Cumbres observations of this event stop at the edge of the strongest dip, and the nearest ZTF point for the separate event 1073 fails the archive's quality cut. Keep 0414 as the stronger unresolved microlensing lead; TIC 144820018 remains the leading off-list transit candidate.

## 0953 / OGLE-2019-BLG-0622: what new images actually measured

The [Las Cumbres science archive](https://lco.global/documentation/archive-documentation/) returns the same 24 distinct reduced i′ science products for the target alias `OB190622` and the sky-position query. All 24 FITS files were downloaded with receipts and SHA-256 digests, including images from Siding Spring, Sutherland and Cerro Tololo. Original FITS coordinates and timestamps identify the [OGLE event](https://ogle.astrouw.edu.pl/ogle4/ews/2019/blg-0622.html); register to the Gaia DR3 comparison field and require the true position to produce over three times as many matches as shifted-field controls. Two images fail the minimum number of plate matches and are omitted. The remaining 22 cover HJD−2450000 **8708.2312–8711.6695**. Of the three preselected ±3.2-day ground-anomaly windows, the numbers of usable images are **0, 1, 0**. The sole in-window frame is 3.011 days before the main dip's centre; it does not sample the dip minimum.

Photometry from all 22 frames uses a common ensemble of 156 usable stars in each of five reductions, with 101 quiet stars anchoring the relative zero point. Five aperture/seeing treatments find an **8.0–11.3%** decline from the first to the last sampled night, with **8.0–9.3%** in the two PSF-matched variants. The target's own field is crowded and the centre and depth of the dip are not independently measured by Las Cumbres. The two PSF-matched variants' scatter against templates trained off the held-out frame is **0.06–0.07 mag**; the comparison stars are much steadier (~1.4–1.6%). The residual on one independent point is aperture- and calibration-sensitive. Do not rank physical models from that one point. [Field registration, time series, and model-transfer diagnostics](inventory.jsonl#L17).

## Does magnifying two background stars explain 0953?

Use the earlier frozen ground windows at HJD−2450000 8704.38, 8714.68 and 8723.68. Compare one point lens magnifying one or two background sources, with a shared Einstein time, geocentric annual parallax and rectilinear relative motion. Fit the geometry on the other geographic sites jointly. For the withheld site only fit a constant blend and a source scale outside all anomaly windows, excluding an extra four days around each window in the nominal score. Chile withholds both [KMT](https://kmtnet.kasi.re.kr/ulens/event/2019/view.php?event=KMT-2019-BLG-0609) and OGLE photometry. Use fixed 0.6% fractional error floors atop quoted errors; the soft-L1 scores are comparative losses, not false-positive probabilities. None of the Las Cumbres data is used in this geometry fit.

| Held-out country | Measurements in windows | One source | Two sources |
|---|---:|---:|---:|
| Australia | 33 | 631.5 | 122.2 |
| Chile | 63 | 924.9 | 327.4 |
| South Africa | 43 | 580.9 | 166.7 |

The improvement holds with one or eight days of additional exclusion. But in the Australia fold, fitted source closest approaches occur near HJD−2450000 **8705.63 and 8710.87**; the Chile/South Africa folds put the later approach near **8723–8725**. The lowest-cost Chile trial hits the optimizer's evaluation limit, but the best trial that did converge still scores **332.5 vs 924.9** on the withheld observations. Large residuals remain in parts of the curve. A single foreground lens with two background sources is a serious non-planet explanation, not a confirmed classification; the tests do not compare this geometry to a fully searched two-lens solution or constrain a companion's mass. [Fit starts, convergence check, and held-out predictions](inventory.jsonl#L20).

## 1073 / OGLE-2018-BLG-0524: right position, wrong data quality

The exact-source [ZTF light-curve query](https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html) places a g-band measurement just **0.081 d (1.94 h)** after the first KMT peak, within **0.066″** of the Gaia source. It and the next night's point have `catflags=32768`, the [archive's image-quality rejection bit](https://irsa.ipac.caltech.edu/data/ZTF/docs/releases/dr13/src/dr13.html). The same-season cone yields four rows for the same object; only one survives the nominal cut, **1.747 d before the second peak** and **4.063 d after the first**. It alone cannot fit a g-band flux scale and blend or validate a mass ratio. The closest frame's exact science image and mask requests returned HTTP 503; one next-night full science FITS is available but its paired mask request failed. The published catalogue points are not promoted to decisive measurements. [Matched epochs and predictions without blend/scale calibration](inventory.jsonl#L60).

## Additional coverage and reproducibility

- The [UKIRT catalogue](https://exoplanetarchive.ipac.caltech.edu/docs/UKIRTMission.html) gives no position-candidate rows within the tested boxes around 0414, 0953, 1073 and 1353, querying all release years. Known UKIRT-2017-BLG-001 is recovered at 0.040″. The [ROME/REA TAP time-series table](https://dc.g-vo.org/rome/q/web/form) likewise yields zero positional rows for these four, but returns 23 around the published OGLE-2018-BLG-1185 planet field (closest row 0.59″). These are limits on the published catalogues, not independent evidence that the events lacked anomalies.
- The [TESS observing dates](https://heasarc.gsfc.nasa.gov/docs/tess/sector.html) and saved target-specific TESScut sector lists do not give coincident frames for the tested features. 0953 is in sector 13, which ended before the August anomalies; the other targets' returned sectors are years later. The modern [MOA Alert Archive](https://moaprime.massey.ac.nz/moaarchive) timed out and the old hostname did not resolve; these are inconclusive, not MOA nondetections.
- [Exact event IDs and frozen search windows](inventory.jsonl#L135) · Archive retrieval (`query_ulens_secondary_surveys.py`) · Relative aperture photometry (`check_ulens_secondary_surveys.py`) · Geographic two-source test (`check_ulens0953_source_hypotheses.py`).

No outreach or observing requests.
