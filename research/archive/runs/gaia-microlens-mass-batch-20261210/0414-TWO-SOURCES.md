# GaiaDR4-ULENS-0414: can one lens magnify two stars?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**A plausible alternative, not a decisive fit.** A compact bump remains when the Earth's orbit is included in a single-lens/single-source model. Adding a second background star allows one foreground lens to predict much of that bump's *local shape*, even at an observatory excluded from training. The double-source model does not consistently predict its *absolute brightness*. This leaves the cause open; the brightness anomaly is more secure than a planetary interpretation.

The test holds out one geographic site at a time (both Chilean telescopes together). Both candidate models use the same physical projected Earth acceleration, and free timescale and microlensing-parallax components. In the two-source model the two stars have different impact parameters and peak dates, but share the same trajectory direction, Einstein time and parallax. Their I-band flux ratio is fitted on training telescopes only; it is not refitted for the withheld location. Nonnegative source and blend fluxes of the withheld telescope are fitted outside the central ±10 d and frozen. All trials, parameters and sensitivity to ±6 or ±14 d are recorded. The selected anomaly is HJD−2450000 8199.71 ± 3.2 d; this is a retrospective, not blind, test.

| Withheld location | In-window measurements | Local excess after one / two sources | Absolute held-out residual loss: one / two sources |
|---|---:|---|---:|
| Australia | 6 | +7.2% / +0.5% | **18.8** / 266.0 |
| Chile | 19 KMT + 3 OGLE | KMT +12.9% / +3.1%; OGLE +10.8% / +4.0% | 2554.7 / **1702.0** |
| South Africa | 8 | +5.3% / −4.8% | **101.6** / 717.6 |

Local excess measures the difference between the centre and flanking data, relative to each predicted flux, not a likelihood or planet mass. The absolute robust loss asks if the withheld measured brightness itself was predicted; lower is better, and only values within the same row are comparable. The results are sensitive to models of the broader event. In particular, excluding the Chilean data drives the one-source timescale to the search upper bound of 500 days, and *both* smooth models underpredict the Chilean absolute bright flux. Different calibration widths keep the directions of the absolute-loss comparisons. The model comparison does not account for all blending, finite-source effects, or time-correlated measurement errors, and this calculation does not fit a binary lens.

**Decision:** keep 0414 for a direct binary-lens comparison against these alternatives. Do not convert its single-lens catalogue mass estimate into a planet mass. No outreach.

[Physical annual-parallax replay](ANNUAL-PARALLAX.md) · [OGLE's unaltered published model vs individual observations](OGLE-GEOMETRY.md) · [Held-out predictions](inventory.jsonl#L3) · Reproduction script (`test_ulens0414_second_source.py`).
