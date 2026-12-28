# Does OGLE's published smooth lens already predict the bright peak?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No.** For GaiaDR4-ULENS-0414 the discovery fits can hit an impact-parameter bound and give displaced peak times. Nevertheless, OGLE's own public single-lens parameters, used directly on its absolute I magnitudes without fitting anything, leave three consecutive bright residuals. Use [OGLE-2018-BLG-0369](https://ogle.astrouw.edu.pl/ogle4/ews/2018/blg-0369.html): HJD−2450000 8200.136, impact parameter 0.702, crossing time 78.115 d, source fraction 1, baseline I=16.282. The standard point-lens geometry reproduces OGLE's advertised peak magnification (1.676). At the three independent OGLE exposures within 8199.71 ± 3.2 d:

| HJD−2450000 | Actual I | OGLE-model I | Excess flux |
|---:|---:|---:|---:|
| 8197.86613 | 15.602 | 15.72243 | +11.73% |
| 8200.75259 | 15.587 | 15.72182 | +13.22% |
| 8202.75089 | 15.645 | 15.72265 | +7.41% |

Center minus flanks (6 comparison epochs) gives **+9.61%**. When the same published geometry is fixed for the three KMT telescopes, fitting only nonnegative source and blend flux outside the withheld time window gives local contrasts of +9.11%, +12.74%, +8.37% (Australia, Chile, South Africa). The later negative departure at 8209.01 d gives −2.47%, −5.99%, −5.70%, and −8.60% (OGLE). The discrepancy is therefore not simply the expected smooth peak rediscovered when part of that peak was masked.

For [OGLE-2019-BLG-0622](https://ogle.astrouw.edu.pl/ogle4/ews/2019/blg-0622.html), use HJD−2450000 8710.157, impact parameter 0.130, crossing time 106.366 d, source fraction 0.436 and baseline I=17.657. Three OGLE points at 8714.68 ± 3.2 d have −5.50%, −10.25% and −8.77% residuals, but only one flank observation: they do not supply a well-measured OGLE centre-minus-flank contrast. The corresponding KMT local contrasts are −11.98%, −14.50% and −11.81%. At 8704.38 d, the KMT contrast is +11.10%, +14.92%, +11.37% (OGLE has one point, +9.18%); at 8723.68 d it is +6.72%, +10.46%, +7.57%, **+8.94%** including OGLE. The fixed-geometry KMT data are independent measurements; OGLE's published reference need not be statistically independent of its own underlying time series. The residuals are grounds to test multiple physical models, not evidence specifically requiring a planet.

Code (`check_ulens_official_ogle.py`) · [Per-exposure direct predictions, flux scaling, coverage, and contrasts for all six windows](inventory.jsonl#L189).
