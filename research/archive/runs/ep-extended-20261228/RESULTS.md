# Three additional transit-like signals in the High EP samples

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

28 December 2026 · TESS reanalysis · [All 44 initial repeats](inventory.jsonl#L52) · [Prediction chart](inventory.jsonl#L51)

Three stars passed a two-event timing check and showed no compelling second eclipse in these TESS light curves. **TIC 165891935** has the flattest fitted bottom, though its two reserved dips were shallower than expected. **TIC 229377753** gave a close depth match. **TIC 23350311** contributed the most events. The source of the fading and the mass of each companion remain open. None is a confirmed planet or a claim to discovery priority.

[Figure record · Earlier and reserved TESS observations folded at the original predictions](inventory.jsonl#L51)

## What repeated

The prediction used all eligible earlier sectors plus the first half of the last sector by good cadence count. The second half of that sector was set aside before detrending. For the previous analyses the whole final sector was available. This is a new split of the same observations. Aperture and PSF photometry use the same pixels.

| TIC and Gaia ID | Sectors | Predicted period (d) | Earlier + reserved dips | Earlier aperture (ppt) | Reserved aperture (ppt) | Reserved PSF (ppt) |
|---|---|---:|---:|---:|---:|---:|
| [165891935](inventory.jsonl#L43) · 716462602957144832 | 21, 47 | 7.60580677 | 4 + 2 | 12.71 | 6.90 ± 1.36 | 7.52 ± 1.57 |
| [229377753](inventory.jsonl#L18) · 3132127719776087424 | 6, 33 | 10.14656252 | 3 + 2 | 17.66 | 18.54 ± 1.70 | 15.94 ± 1.46 |
| [23350311](inventory.jsonl#L30) · 5400854751187824896 | 9, 10, 36 | 3.57792249 | 13 + 3 | 10.80 | 9.40 ± 0.97 | 9.26 ± 1.50 |

Depths are parts per thousand of stellar flux. Errors describe internal scatter and local photometric noise. A positive depth indicates dimming. Every counted primary event above was positive in the aperture reduction. The TESS-only fits below use all available selected sectors **after** testing. They describe the shape and update the timings for later checks. A fitted central depth can exceed the median depth across a finite window.

| TIC | Refitted period (d) | Midpoint (BTJD) | Full width (h) | Peak (ppt) | Odd − even (ppt) | Half phase (ppt) |
|---|---:|---:|---:|---:|---:|---:|
| 165891935 | 7.60600506 | 1876.26242 | 4.10 | 10.61 | −1.80 ± 2.09 | −0.74 ± 1.38 |
| 229377753 | 10.14670035 | 1475.27862 | 3.99 | 19.72 | +0.52 ± 1.00 | −1.44 ± 0.54 |
| 23350311 | 3.57798788 | 1545.87446 | 3.08 | 12.69 | −1.33 ± 2.10 | +0.82 ± 0.92 |

BTJD is BJD TDB − 2457000. Extra digits preserve the timings for reproducible folding. No formal orbital uncertainty is implied. [Odd/even estimates](inventory.jsonl#L50) use separate inverse-variance weighted means of native-cadence event depths from a shared trapezoid fit. The half-phase estimates use the original windows. Across the other phases, the strongest weighted box in each case had a local event-depth signal-to-noise ratio below 1.2 when remeasured with two-sided baselines. Sparse coverage, faint or grazing companions, contaminating light and eccentric binaries can evade these checks.

## Search and controls

Reused [High EP 1](../gaia-ep-subthreshold-20261212/RESULTS.md) and [High EP 2](../gaia-ep-reserve-20261212/RESULTS.md), with 142 and 203 eligible stars respectively. Checked the project TESS index, diary, coverage, run history, current reports, earlier nominations and target IDs. No new observations. The [older injection test](../gaia-ep-edge-calibration-20261212/RESULTS.md) recovered only two of eleven long-gap cases through final prediction. For TIC 23350311 the earlier 3.57861108 d trial would be roughly 2.9 hours late at cycle 210 relative to the new fit. TIC 229377753 had no previous nomination. TIC 165891935 had four shorter ones.

1. [Search](inventory.jsonl#L53) checks file hashes against the original TGLC receipts, Gaia DR3 identifiers, time system and sector. Use both zero-flag cuts. Split before binning and detrending. In the 1,173 selected sector files, use 20-minute bins or the native 30-minute cadence. Apply a running median near 1.16 days in contiguous segments. Search aperture data at 22,520,120 trial periods across 345 stars. The logarithmic grid spans 0.49 to 21 d with five box widths from 0.05 to 0.21 d. This extends both ends of the previous 0.70 to 15 d range and gives smaller timing steps at long periods.
2. Up to eight predictions per star survived training checks, including at least three locally covered dimmings. Save training outputs (`runs/ep-extended-20261228/train`) before scoring reserved samples (`runs/ep-extended-20261228/test`). The 1,291 predictions cover 249 stars, including 135 previously lacking forecasts. The loose cut required reserved aperture and PSF signal-to-noise above 3 and 2, respectively, training PSF above 1.8 and an aperture depth ratio between 0.35 and 2.8. There were 44 passes on 28 stars, including all five previous repeat stars or their harmonics.
3. [Post-selection checks](inventory.jsonl#L49) added at least two measured events per reserved reduction, reserved signal-to-noise above 4.5 and 3, training aperture at least 5 and a training box score of at least 10. Nine predictions on eight stars passed, including a double-period alias of TIC 23350311. Three were previously flagged stars, TIC 441636652, 353301311 and 195156650. The two likely eclipsing binaries below leave the three in the tables.
4. [Shifted-window results](inventory.jsonl#L48) repeat both checks at 23 fixed phase offsets from 0.155 to 0.845 with the same earlier predictions. These gave 127 loose passes combined and zero tighter passes. The offsets share observations, can hit true harmonics, and the tighter cuts were chosen after inspection. This cannot establish a false-alarm probability.
5. [Shape and secondary checks](inventory.jsonl#L2) fit finite-exposure trapezoids to calibrated aperture flux at native cadence with a local linear baseline per event. Search other phases in the combined binned light curves, then check the strongest box against local baselines. Neither the trapezoid nor a missing secondary gives a mass measurement.

## Other outcomes

- [TIC 167392679](inventory.jsonl#L22) showed a 16.1 ppt second eclipse near phase 0.285. [TIC 23649867](inventory.jsonl#L45) showed 3.5 ppt near phase 0.496. Local signal-to-noise ratios were 40 and 8.8. Both favour eclipsing binaries.
- [TIC 267758424](inventory.jsonl#L33) had seven earlier events and only one reserved event. Its 15.00177 d fit gives a 7.11 h duration and 19.1 ppt central depth. It merits separate checks of stellar radius and dilution. It misses the two-event cut.
- [TIC 346638193](inventory.jsonl#L9) and [TIC 50993470](inventory.jsonl#L16) each contributed one reserved event. Their nearly triangular shapes with about 3% peak depths and ingress fractions of 43% and 40% leave large or grazing companions plausible. A [separate Gaia DR3 catalogue check](../ep-extended-ground-20261228/inventory.jsonl#L152) identifies TIC 50993470 as a single-lined spectroscopic binary with period 9.17143 ± 0.00214 d, matching the TESS signal.

## Analysis record

The offline workflow compares each stage’s output with the saved files when repeated.

Module records in execution order

[search](inventory.jsonl#L53) → [audit](inventory.jsonl#L2) → [controls](inventory.jsonl#L49) → [chart](inventory.jsonl#L47)
