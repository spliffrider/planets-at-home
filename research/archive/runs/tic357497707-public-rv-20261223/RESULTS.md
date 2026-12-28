# TIC 357497707 — Can existing observations determine the mass?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

23 December 2026 · **Keep as a strong transit candidate. Planetary mass remains unconfirmed.** A dark object of one Jupiter mass and one of twenty Jupiter masses give almost identical primary eclipses when the radius and transit path are fitted. The main star's Gaia spectra lack the precision to resolve these examples. An unresolved eclipsing pair is a separate open question. No probability of planetary origin was calculated.

## What was reanalysed

TIC 357497707 = Gaia DR3/DR4 1317934702171679616 = 2MASS J16260231+2933321. Checked the project coverage, target list and diary, the [original search](../gaia-ep-reserve-20261212/RESULTS.md), [shape analysis](../gaia-ep-reserve-shape-20261212/RESULTS.md), [spectral analysis](../tic357497707-lines-20261212/RESULTS.md), [LAMOST visits](../gaia-ep-reserve-external-20261212/RESULTS.md) and [blend tests](../tic357497707-blend-20261212/RESULTS.md). All times and data below are from the same observations. The new archive queries retrieved metadata only.

### TESS

[Refit](inventory.jsonl#L48) · [Results](inventory.jsonl#L43) · [Comparison](inventory.jsonl#L23). The original hashes and event lists matched. Use 2,248 measurements in 26 events in sectors 24, 25, 51, 52, 78 and 79. Assume the main star has mass 1.00536 and radius 0.93583 in solar units. Use the original cadence-integrated, circular, limb-darkened model with a dark secondary. At each fixed companion mass, use the total system mass for the orbital separation, and refit the radius ratio, impact parameter, ephemeris and late aperture scale factors. No mass-radius prior or limits on thermal emission were imposed.

| Mass assumed (Jupiter masses) | Radius fitted (Jupiter radii) | Impact parameter | Duration (h) | Predicted stellar velocity semi-amplitude (km/s) |
|---:|---:|---:|---:|---:|
| 1 | 1.1063 | 0.4275 | 2.5451 | 0.140 |
| 13 | 1.1055 | 0.4201 | 2.5426 | 1.809 |
| 20 | 1.1050 | 0.4157 | 2.5411 | 2.771 |
| 30 | 1.1043 | 0.4092 | 2.5392 | 4.131 |
| 40 | 1.1038 | 0.4031 | 2.5369 | 5.474 |

The one and twenty Jupiter mass fits differ by 14.35 seconds in duration. The latter changes the robust loss by −0.077, or −0.121 with the alternate extraction and −0.108 using DR3 stellar parameters. These changes have no calibrated significance. The two reductions share pixels. Example masses test the geometry only. [Transiting brown dwarfs can have similar radii](https://iopscience.iop.org/article/10.3847/1538-3881/ab9b84).

### Gaia spectra

[Velocity test](inventory.jsonl#L49) · [Results](inventory.jsonl#L50). Use the same 62 RVS crossings in 44 groups, with 58,856 usable pixels. Checked the epoch and spectrum IDs and hashes against the original analysis. Use the original 5500/6000 K template mixture at 38 km/s with Gaussian width 11 km/s and the original stationary line depth. Subtract local continuum level and slope per crossing and fit away a shared time-independent spectrum using the previous masked projection. Project a template velocity derivative multiplied by minus sine of orbital phase through the same operator. Fit the signed coefficient by least squares with crossing weights from the median pixel uncertainty. Use the 26-event TESS timing (P = 3.0079062365 days, epoch 1957.9418841 BTJD TDB). The predictions assume an edge-on circular orbit. Exact template shifts of 0.140 and 2.771 km/s return 0.140 and 2.748 km/s in the linear response check.

The fitted signed semi-amplitude is **+0.40 ± 2.23 km/s**. Scatter is the square root of the group sandwich variance with the G/(G−1) correction and 0.8-day grouping. The quality subset gives +0.59 ± 2.31. The first and last 22 groups give +4.20 ± 2.74 and −2.97 ± 2.79. Changing systemic velocity by ±2 km/s or broadening to 15 km/s gives central estimates between −0.28 and +1.00. The earlier TESS clock gives +0.40 ± 2.23. This is a sensitivity diagnostic with template, depth and timing held fixed. No detection, calibrated mass interval or independent constraint to combine with earlier RVS tests follows. The previous two LAMOST nights used different resolutions and have an uncalibrated relative zero point.

### Public archive coverage

[Queries](inventory.jsonl#L37) · [Additional archives](inventory.jsonl#L15) · [Footprint retry](inventory.jsonl#L38) · [Offline audit](inventory.jsonl#L2). The [NASA composite planet table](inventory.jsonl#L24) and [TOI table](inventory.jsonl#L26) gave no matches by identifier or within the roughly ±60 arcsec search box. [ExoFOP](https://exofop.ipac.caltech.edu/tess/target.php?id=357497707) listed zero public TOIs, CTOIs, planet parameters, imaging, spectroscopy, time series or files. [Exo.MAST](inventory.jsonl#L13) returned an empty TCE list. No source match in Gaia DR4 nss_two_body_orbit, nss_two_body_orbit_supp or rvs_two_body_orbit.

No matches in the positional searches of [Keck HIRES](inventory.jsonl#L19), [Keck KPF](inventory.jsonl#L21), [NEID L2](inventory.jsonl#L28), [ESO ObsCore spectral footprints](inventory.jsonl#L7), [CFHT](inventory.jsonl#L3), [HERMES](inventory.jsonl#L18) or [PolarBase SSA](inventory.jsonl#L35). The [two cached NOT/FIES lists](inventory.jsonl#L16) contain 37,713 and 9,330 pointings with none within 60 arcsec. The lists only cover parts of 2006–2024. The registry query reached the requested 90 rows and is for service discovery only. SOPHIE returned 403. SIMBAD could not be verified. The direct ESO raw query timed out, although the ObsCore footprint query succeeded. The failed PolarBase catalogue request was superseded by the SSA query. No claim of exhaustive coverage or originality.

**Most useful follow-up.** Precise same-instrument velocities at several phases, including both predicted velocity extrema, together with line-profile checks for contamination. The [Gaia image tests](../tic357497707-ipd-20261212/RESULTS.md) still allow a very close eclipsing pair in projection. More transit timings alone would do little to resolve either possibility.

Offline analysis in order · [test_shape](inventory.jsonl#L48) → [test_velocity](inventory.jsonl#L49) → [audit](inventory.jsonl#L2) → [compare](inventory.jsonl#L5). The [figure code](inventory.jsonl#L5) plots instantaneous central profiles and 15-minute medians after local baseline subtraction and late aperture correction. Fits integrate the actual exposure lengths.
