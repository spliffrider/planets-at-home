# Gaia-TROI-00976: independent, resolved ZTF transit recovery

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **The repeating eclipse-like dip is on the Gaia target at ZTF resolution.** This makes a blend with any of the four checked resolved neighbours an unlikely explanation. The nature of the eclipsing body is still open; do not call it a discovery.

Identity: **Gaia DR4 2232761567990029312**, **TIC 467362681**, **2MASS J22561097+7447385**, position (344.0457604°, +74.7940300°), G=14.046. It is distinct from Gaia-ASOI-00976 (465997908605233280).

## Test of the independently predicted transit times

For each exact Gaia position within 1.8 arcsec, retrieved the [public ZTF g and r light curves](https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html). Filtered to catflags=0, finite positive errors under 0.3 mag, and one appearance per exposure. Used MJD plus half of the integration time (the resulting HJD reproduces the catalogue timestamp to <1 second), applying the barycentric correction to TDB. Used the externally fixed Gaia/TESS period (2.50156344 d), midpoint (BTJD 1764.87343363) and duration (3.984 h); there is no ZTF period or phase optimization in the primary test. Fit a small trapezoid template in magnitude, baseline for each ZTF object ID, per-band robust out-of-transit noise floor, and used the larger of formal and night-cluster errors.

| ZTF curve | Distance from Gaia target | Primary depth ± uncertainty (mmag) |
|---|---:|---:|
| Gaia-TROI-00976 | 0″ | **11.05 ± 2.17** |
| Gaia 2232762323904272256 | 26.70″ | 3.44 ± 2.99 |
| Gaia 2232761563694276480 | 24.06″ | 2.36 ± 3.57 |
| Gaia 2232761602349769728 | 43.58″ | 3.44 ± 3.74 |
| Gaia 2232761533631313920 | 36.92″ | 1.25 ± 6.94 |

- Target: 1,244 points on 644 nights, 69 measurements in 49 separate predicted transit windows (not 49 individually detected transits), April 2018 to October 2025. The amplitude corresponds to about **1.01% ± 0.20%** in flux. ZTF r gives 12.30 ± 2.29 mmag and g 6.88 ± 4.32 mmag; their difference is not compelling and does not establish achromaticity.
- Letting the baseline vary by ZTF object and season gives 10.68 ± 2.44 mmag. Dropping each season in turn gives positive amplitudes 8.04–11.83 mmag. Matched-image differential photometry against each nearby star separately gives 7.61–8.94 mmag, with uncertainties 2.34–7.18 mmag. These checks reuse the same target data; do not multiply their significances.
- With the seasonal intercepts, 1 of 100,000 sign-flip replays of the night-level residual scores was at least as positive as the fixed-template observation. This is a sensitivity test assuming independent symmetric night-block score signs, not a population-wide false-alarm rate or a planet false-positive probability. Eleven offset controls give no comparable dimming. A diagnostic phase grid peaks at +0.0116 orbital cycles (~42 min), still inside the fixed window; do not promote it to a new ephemeris. Its outside-primary maximum is 2.23 in the IID template-score units, not a calibrated significance.
- The target shows no clear secondary at half phase (0.19 ± 1.99 mmag) or odd/even difference (11.85 ± 2.57 vs 9.86 ± 3.78 mmag). The limit is for this timing and width; a fainter or eccentric companion is possible. Using the four ZTF neighbours’ measured brightness ratios in g/r as approximate proxies, even granting the brightest nearby star full contribution to the aperture, a ~1% total dip would require it to fade by ~35 mmag. Measured depth on that star is 3.44 ± 2.99 mmag. The other three are even fainter, requiring substantially larger eclipses. This does not resolve any companion within the target's point spread function.

## Spectra and disposition

Exact TIC is publicly present in ExoFOP, where the inspected TOI section and file list are empty. No target spectrum matched the queried public ESO position box, Keck/HIRES, NEID L0/L2, HERMES, LAMOST low/medium or APOGEE positions. SIMBAD position and exact aliases gave zero rows. The alternate ESO box completed after the original cone timed out; DESI timed out, SOPHIE returned forbidden, neither is a negative result. Positions/aliases are not an exhaustive unpublished-data search. [Earlier Gaia–TESS report](../troi-tess-expanded-20261208-oRtkTD/RESULTS.md) gives explicitly insufficient Gaia RVS constraints.

**Status: independently recovered transit candidate on the target at ZTF resolution.** A hot-Jupiter-sized occulter is compatible with the measured light curve; a brown dwarf, faint eclipsing companion, or unresolved blend is not ruled out. The current mass evidence cannot separate those possibilities. No new planet verified and no outreach.

[ZTF fitted values](inventory.jsonl#L44) · [matched-exposure check](inventory.jsonl#L43) · [night-block replays](inventory.jsonl#L45) · [IRSA target query](inventory.jsonl#L33) · [ESO search receipt](inventory.jsonl#L6) · [HIRES](inventory.jsonl#L15) · [HERMES](inventory.jsonl#L12) · [NEID](inventory.jsonl#L23).

The analysis of the archived light curves used `check_troi_00976_ztf.py`, `check_troi_00976_ztf_differential.py`, and `check_troi_00976_ztf_null.py`. Use a new run directory; the result writer is exclusive.
