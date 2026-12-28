# Gaia-ASOI-00080 — RV and variability vetting, 7 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Watchlist, not independently confirmed.** Two LAMOST nights are real RV measurements, but neither can test the nominal 29 m/s semiamplitude. Gaia photometry supports rotational activity. A six-sector TESS screen found no convincing recurring short-period eclipse in the blended light of the pair. Neither result explains away or confirms the long-period astrometric signal.

## Identity and nearby light

- Candidate: Gaia `515708925243187072`, BD+63 354 B, HJ 1122 B, 2MASS J02441883+6410291, TIC 50616953. Gaia DR4 J2017.5: 41.0793843969°, +64.1746909493°, G=10.526. DR3 parallax ~24.20 mas.
- Brighter component: Gaia `515708925243186560`, BD+63 354 A, TIC 50616959. Gaia DR4 J2017.5: 41.0832865371°, +64.1769661098°, G=9.238. **10.224 arcsec** separation, or ~422 AU projected at ~41 pc. Gaia DR3 shows similar proper motions and parallaxes. Talaber et al. (2023), [double-star measurements](https://www.jdso.org/volume19/number3/Talaber_264_277.pdf), identify both Gaia source IDs and report a separation of 10.224 ± 0.061 arcsec. The nearby 7.421 figure in their Table 2 is the *absolute magnitude* of B, not the separation.
- A and B have TIC T magnitudes 8.607 and 9.698; B contributes ~27% of their combined flux if both are captured in full. This is not a measured aperture dilution. The separation is ~0.49 [TESS pixels](https://mast.stsci.edu/tesscut/), so the simple aperture cannot assign modulations or dips uniquely to B. The wide pair is a different scale from the proposed few-year orbit; its existence alone does not explain that orbit.
- Catalogue context: the published supplementary `OrbitalAlternative` period is ~1778 days; the nominal 29 m/s RV semiamplitude assumes that model and a dark companion. The main catalogue adopts `JerkColour`; the [earlier astrometric holdouts](../heart-holdout-20261207T213157Z/RESULTS.md) favor an orbit on full-baseline folds but give an unstable early-only period. There is no reliable ephemeris for scheduling phase-specific RVs.

## Independent radial velocities

The [LAMOST DR12 v2.0 MRS catalogue](https://lamost.org/dr12/v2.0/table/med_catalogue) returned the same 16 rows by exact Gaia ID and 15 arcsec cone. Red/blue partner rows and coadds are not additional visits. Three exposures per night give **two independent observing nights**. Use the zero-point-corrected red-arm coadds (`rv_r1`, both flags 0); the combined-arm values are an internal check, not an independent time series.

| Date (catalogue `obsdate`) | LAMOST obsid | Red-arm RV (km/s) | Combined-arm RV (km/s) |
|---|---:|---:|---:|
| 2018-11-22 | 692502130 | +1.54 ± 1.29 | +0.51 ± 1.58 |
| 2021-11-17 | 943112135 | +1.30 ± 1.42 | +0.31 ± 1.42 |

Red-arm difference −0.24 ± 1.92 km/s (formal quadrature). Individual errors are ~44–49 times the nominal planetary semiamplitude, so this is not evidence for or against the wobble. Gaia's 57 valid RVS transit velocities (median error 0.613 km/s; sample scatter 0.530 km/s) are also too noisy and not independent of Gaia as a mission. None has the assumed-double-lined or emission flag; that does not exclude binaries or activity. Gaia DR4 contains no RVS orbit row for B.

No matches in the queried public [Keck HIRES](https://koa.ipac.caltech.edu/UserGuide/PyKOA/TAPClients.html) and [NEID](https://neid.ipac.caltech.edu/search.php) cones (20 arcsec), [HERMES](https://mercatorvo.ster.kuleuven.be/hermes/q/ssa/form) and [CARMENES DR1](https://dc.g-vo.org/carmenes/q/ssa/info) cones (30 arcsec), or SDSS APOGEE DR19 coordinate box. SIMBAD velocities associated with B are Gaia entries. The SOPHIE service rejected the query (403); do not infer absence. This is a bounded public-archive search, not evidence that no other spectra exist.

## Activity and eclipses

- [Gaia DR4 rotational-modulation table](https://gaia.aip.de/metadata/gaiadr4/vari_rotation_modulation/): for B, 3.021 ± 0.287 d, four valid segments and a mean sinusoid fit amplitude of 0.01309 mag. A has a separate 4.972 ± 0.646 d entry. These are catalogue rotational estimates, not coherent ephemerides. A simple whole-baseline periodogram of the unfiltered within-band variability (after finite-value and CCD-count screening) instead prefers ~13.43 d in B; it is not an independent confirmation of the 3 d estimate, nor established as a second physical period. A strong effect on RVs or on Gaia's measured positions has not been measured.
- B's 183 usable individual Gaia G transit averages scatter by 8.11 mmag RMS, versus a 0.64 mmag median formal epoch uncertainty. G and RP are positively correlated in 159 three-band matches (r=0.68). A and B G brightness residuals show no meaningful linear correlation across 177 uniquely time-matched epochs (r=−0.028); the two series are not just copies of the same variation. No Gaia eclipsing-binary catalogue entry for either component. Sparse Gaia sampling and potential systematics limit inference from any single dip.
- [MAST TESScut](https://mast.stsci.edu/tesscut/): all six available sectors (18, 19, 58, 59, 85, 86), 41,426 quality-zero, finite samples. Simple 3×3 aperture and local background; 30-min bins, running-median detrending separately across gaps. Searched ~0.5–9 d with ~1.5–4 h box dips; effective upper bound was the lesser of 9 d and one third of the usable sector span. The candidate peaks changed between sectors. At tested ephemerides some observations dipped but the later predictions did not consistently repeat. For example, the sector 19 best candidate (6.569 d, 1.90 parts per thousand) produced −0.15 and +0.04 ppt local depth in the two covered predictions in sector 18; the sector 58 best (7.595 d, 0.714 ppt) produced +0.12, +0.06, +0.07 and −0.06 ppt in sector 59. This is an exploratory screen, with no injection–recovery completeness claim and no pixel-response deblending. No persuasive short-period eclipse; rare, shallow or long-period events remain untested or cannot be excluded. No transit is expected from the nominal non-edge-on ~4.9-year astrometric fit.

The original payloads and per-request UTC receipts are in this folder. [Machine-readable measurements and holdouts](inventory.jsonl#L51), [B epoch export](inventory.jsonl#L21), [A epoch export](inventory.jsonl#L16), analysis script (`check_00080_light.py`) and archive queries (`followup_00080.py`).

**Disposition:** retain as an interesting, activity-flagged astrometric candidate. A meaningful independent RV test needs substantially more precise, component-resolved measurements and activity diagnostics. No outreach.
