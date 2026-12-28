# Reserve TESS targets: secondary, parity and tidal checks

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No convincing secondary eclipse, alternating primary or positive circular ellipsoidal signal in these tests.** This does not distinguish a planet from all eclipsing binaries. In particular only one even primary is complete in the later data for TIC 357497707.

## What is new

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer local runs for the IDs and aliases. The [reserve search](../gaia-ep-reserve-20261212/RESULTS.md) found the primary, included a coarse half-phase veto and checked [later difference images](../gaia-ep-reserve-20261212/inventory.jsonl#L1095). This reuses those TGLC and TESSCut measurements. New questions: do the event times or depths alternate; does a faint secondary, including a displaced one, recur; does the flux outside eclipse follow the twice-orbital variation of a circular binary? No downloads or messages. No Gaia or ground brightnesses in the fits.

Use the [all-TGLC clocks](../gaia-ep-reserve-20261212/inventory.jsonl#L1087) (SHA-256 4acbfb9a2f17049fe7ff5315108772b525cc7aa2abdf3afa3eb359b6ec78fdf1). Check DR3/DR4 and TIC associations, TGLC headers and hashes, sector IDs, later cutout hashes and TDB timestamps. No period scan. TGLC calibrated aperture and PSF share observations; later 0.95- and 1.45-pixel extractions share observations. The latter subtract a moving sky plane fit to faint outer pixels and a static pedestal. Apertures have different dilution.

| TIC | Gaia DR3/DR4 | Period (d) | TGLC sectors → later sectors |
|---|---|---:|---|
| 357497707 | 1317934702171679616 | 3.007903747 | 24,25,51,52 → 78,79 |
| 353301311 | 3451888275478143232 | 6.552073546 | 19,43,44,45 → 71,72,73 |
| 195156650 | 3378014013353101696 | 5.044170101 | 43,44,45 → 71,72 |

## [Measurements and time-block errors](inventory.jsonl#L8)

Positive eclipse depth means fainter; positive timing means later. Brightness units are parts per thousand (ppt). Report PSF and wider later aperture below; other reductions are sensitivity checks, not more events.

| TIC and reduction | Even/odd events | Odd−even depth | Odd−even min | Half-phase depth | Ellipsoidal coefficient |
|---|---:|---:|---:|---:|---:|
| 357497707 PSF | 10/9 | +0.83 ± 1.09 | +0.24 ± 2.68 | −0.61 ± 0.78 | +0.19 ± 0.19 |
| 357497707 later | 1/5 | — | — | −0.54 ± 0.95 | +0.05 ± 0.28 |
| 353301311 PSF | 8/6 | −0.04 ± 0.93 | +1.29 ± 3.28 | +0.13 ± 0.46 | −0.18 ± 0.09 |
| 353301311 later | 5/6 | +0.08 ± 0.46 | +5.43 ± 2.87 | +0.29 ± 0.29 | −1.83 ± 1.53 |
| 195156650 PSF | 7/6 | +0.15 ± 1.25 | −5.44 ± 3.69 | −0.96 ± 0.84 | −0.08 ± 0.13 |
| 195156650 later | 4/4 | +0.31 ± 0.92 | +0.35 ± 5.44 | −0.50 ± 0.57 | −0.70 ± 0.50 |

**Parity.** Fit a cadence-integrated symmetric trapezoid, with separate local intercepts/slopes, a common depth, centre correction, linear drift, odd−even terms and shared duration/ingress. These are nuisance terms for testing alternation, not a revised orbit. Use robust loss with event noise from adjacent out-of-eclipse points. Take the largest nominal, event- and sector-clustered, and whole-event jackknife error. For TIC 357497707 the late cycles are 491, 493, 497, 501, 502 and 503. Deleting 502 makes alternation unidentifiable. Ignore the numerical coefficients for that deletion and the late parity errors in the low-level fits; the summary marks both late parity comparisons unavailable.

**Timing drift.** TIC 195156650’s late common offsets of −51.2 (core) and −49.2 minutes (wide) are inside the 72.4-minute forecast uncertainty from the original epoch-period covariance at mean cycle 155.5. Moving the half-phase box by each channel's own common offset, as a diagnostic only, gives −0.29 ± 0.70 and +0.14 ± 0.68 ppt respectively. Do not infer a changing period. For TIC 357497707 and 353301311 the corresponding propagated timing errors are 5.9 and 6.7 minutes.

**Secondary.** Compare a median inside one original box width with equal-weight local medians on both sides 0.83–2 widths away; require two cadences in each region. Average over events (20/9, 11/6 and 13/9 at half phase, PSF/later in table order). Errors use the largest cycle-block, sector-block and short-timescale noise estimates. Also test half-width boxes. Too few sectors for accurate false alarm rates. For displaced eclipses choose the best standardized dip on TGLC aperture alone, at least six events, outside the primary and half-phase neighborhoods. This is exploratory; the training maxima over 84, 114 and 162 trial phases are biased high. Evaluate once at the same phase on the later pixels:

- **357497707:** phase 0.6667, early aperture +1.55 ± 0.53 and PSF +1.55 ± 0.60 ppt; later core 0.00 ± 0.73 and wide −0.80 ± 0.56. Not repeated.
- **353301311:** phase 0.8776, early aperture +0.63 ± 0.41 and PSF +0.19 ± 0.49 ppt; later wide +0.37 ± 0.23. Too weak.
- **195156650:** phase 0.7755, early aperture +2.18 ± 0.95 and PSF +0.73 ± 0.98 ppt; later wide +0.16 ± 0.72. No persuasive match. The uncertain ephemeris also weakens this comparison.

**Harmonics.** Exclude ±1.10 box widths around primary and opposite phase. Fit a separate quadratic per stretch (gaps >0.7 d; minimum 50 samples and 0.9 periods) jointly with the first three orbital harmonics, screening extreme residuals. Use the largest formal, orbital-cycle and sector-block errors. For angle θ=2π(t−c)/P, a positive coefficient on −cos(2θ) would mean brighter quadratures. Only this coefficient is in the table; also check linear baselines, wider masks, aperture, core and raw TGLC columns. For example, 353301311’s nominally negative PSF coefficient becomes +0.13 ± 0.25 ppt with raw PSF; 195156650’s raw PSF gives +0.29 ± 0.13 but raw aperture +0.04 ± 0.13. Differences between reductions and dilution prevent reliable mass limits. No general test of eccentric tides, spots, grazing binaries, or unresolved blends.

## Reproducibility

Main script (`check_reserve_tides.py`) then controls and summary (`check_reserve_tides_controls.py`). In the low-level files, parity parameters are mean depth, odd−even depth, common time shift, drift over the series, odd−even time, width ratio and fractional ingress. Times in minutes. Harmonics are −cos 2θ, sin 2θ, cos θ, sin θ, cos 3θ, sin 3θ. Files include input hashes and event cycles. Use summary.json for parity with the jackknife floor.

[357497707](inventory.jsonl#L6) · [controls](inventory.jsonl#L5) · [353301311](inventory.jsonl#L4) · [controls](inventory.jsonl#L3) · [195156650](inventory.jsonl#L2) · [controls](inventory.jsonl#L1)
