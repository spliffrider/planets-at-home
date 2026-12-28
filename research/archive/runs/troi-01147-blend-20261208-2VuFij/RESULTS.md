# Gaia-TROI-01147: archival imaging and blend limits

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **No new planet verified.** A separate bright blend a few arcseconds away is harder to reconcile with the images, but the archives do not rule out a sub-arcsecond blend or determine the mass of an on-target companion. No outreach.

## Catalogue matches and light budget

Exact Gaia DR4 `5392615977420910336` and TIC `106734003` match on the [public ExoFOP target page](https://exofop.ipac.caltech.edu/tess/target.php?id=106734003). That page reports zero imaging observations, spectra, companion records or files. This is coverage of a public page, not proof of no high-resolution imaging; a [Gemini archive](https://archive.gemini.edu/help/api.html) request was forbidden. Gaia reports RUWE 0.978, zero IPD multi-peak fraction, and flags epoch astrometry and images as present; the corresponding download attempts reset. These flags cannot establish that the source is single.

The [DELVE DR3](https://datalab.noirlab.edu/data/delve) search returns the star as the sole detection within 13″ of its Gaia position. The [NOIRLab Source Catalog](https://datalab.noirlab.edu/data/nsc) returns several closer, faint objects. The brightest measured NSC z-band source between 1″ and 13″ is **z=20.08 at 8.45″** (one detection with flags); the target is **z=12.74**, so even if that detection is real and completely disappears it removes only **1.16 ppt of the combined z-band light**. This compares same-band fluxes, not a direct TESS-band upper limit. The bright source 28.65″ away has i=16.24, z=16.11 in DELVE. Bright enough for a suitably deep TESS eclipse in principle, it lies far from the observed transit centroids, and is far outside the nominal tiny Gaia astrometric windows. [Earlier localisation and independent Gaia timing](../troi-tess-20261208-R3DGW6/RESULTS.md). The catalogue boxes (±31″ in both projected directions) test sources the catalogues resolved; small separations and completeness near the bright target are not covered by the absence of a detection.

A **6.27 ppt** dip requires a fully eclipsed source to supply at least **0.627% of the total light** in the observed band (Δmag ≤5.50), or **1.254%** if only half the source light disappears (Δmag ≤4.74). The [transit-shape stress tests](../troi-tess-20261208-R3DGW6/VETTING.md) fitted off-target models supplying **10.6%, 5.2% or 2.6%** of total light, depending on the eclipsing body's relative size. Those are contrast targets, not a proof that all physical blends require at least those flux fractions. DELVE and NSC do not have a bright separately resolved source within 13″ consistent with these particular models in similar optical bands.

## Calibrated image and injection checks

The tiled Legacy Survey DR10 has a covered g-band exposure here but its catalogue position was a forced Gaia point source (`FITBITS` bit 0), and no useful r/i/z tiled data at target. Do not treat an all-zero cutout as a non-detection or the forced point-source fit as a binarity constraint. [Legacy Survey bit definitions](https://www.legacysurvey.org/dr10/bitmasks/).

The [NOIRLab calibrated image archive](https://datalab.noirlab.edu/docs/manual/UsingAstroDataLab/DataAccessInterfaces/SimpleImageAccessSIA/SimpleImageAccessSIA.html) returned full-chip data for 20-second DECam i and z exposures from 2014-03-20. The z core is heavily flagged and excluded from quantitative inference. In i, six nearby field stars have Moffat widths of **1.47–1.52″**; the target's fitted width is **1.53″**. Nine core pixels in the starting aperture are masked when the union of native pixel registration and the WCS-indicated 1-pixel x/y offset is excluded. Refit the primary's centroid, width, ellipticity, amplitude, and a sloping background each time. At each separation, fit trial point sources at eight detector angles and insert artificial sources at the same positions into the real image. The nominal synthetic flux fractions (of total flux) are 10.6%, 5.2%, and 2.5%. Published data and matched quality masks are unchanged; these are synthetic additions only in memory.

| Tested separation | Brightest extra source fitted in the real image, Moffat (secondary/primary) | Smallest recovered ratio after a 2.5%-total-flux injection |
|---|---:|---:|
| 0.90″ | 11.55% | Fit sometimes negative; no useful limit |
| 1.25″ | 3.35% | 0.77% |
| 1.75″ | 1.27% | 1.75% |
| 2.50″ | 0.32% | 2.22% |
| 3.50″ | 0.074% | 2.45% |

At **2.50″ and 3.50″** these ratios and all tested brighter injections are cleanly distinguishable in the Moffat trials. The one-component Gaussian is a poor match to the bright image (target χ² 8022 for 124 nominal degrees of freedom vs 329 for Moffat), and some two-component Gaussian fits do not converge. It is an illustration of model sensitivity, not a second detection or a calibrated contrast curve. Near the core, masking, primary shape residuals, and position degeneracy prevent a reliable general upper limit. We do not extrapolate between tested angles, claim statistical completeness, or convert i-band limits to all TESS blend colours. The most useful remaining distinction is between a planet or brown dwarf on the target and a much closer or different-colour eclipsing blend.

[Injection grid with solver flags](inventory.jsonl#L8) · [NSC source rows](inventory.jsonl#L92) · [DELVE source rows](inventory.jsonl#L25) · [DECam query receipt](inventory.jsonl#L15) · archive query code (`query_troi_blend_archives.py`) · image test code (`check_troi_decam_blends.py`). For a clean reproduction use a new run directory, query `--seeing` before `--decam`, and run the blend checker on the downloaded i frame/mask. The i-band inference is based on the Moffat models, not the failed/poor Gaussian fit. Data: ESA Gaia/DPAC, NASA TESS/MAST, NSF NOIRLab.
