# TIC 144820018: archival blend limits and infrared transit check

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **VISTA constrains several wider blends, but it does not resolve a sufficiently close eclipsing star.** WISE has too little usable transit coverage on this target to discriminate by colour. Neither result establishes a mass or a new planet.

## What the actual VISTA pixels can detect

Use the native [ESO VISTA/VVVX](https://www.eso.org/rm/api/v1/public/releaseDescriptions/181) Ks pawprints previously recovered for the independent target Gaia **5329091830578000512** / **TIC 144820018**. Select one frame per night by the delivered seeing (under 2.1 pixels), excluding mosaics and target apertures less than 0.45 mag fainter than the header's saturation limit. This gives **six nights**, across two chips, with fitted target FWHM of **0.60–0.71 arcsec**. Include **45 comparison-star stamps** near the target and with similar Ks brightness; the same stars can recur on multiple nights. WCS determines sky position angle. Fit an elliptical Moffat profile with a sloping background and a free centre, ellipticity and width. For each tested separation, eight angles and four flux fractions, inject a shifted copy into the actual target pixels and refit the single-star model; compare the positive remaining companion score to the largest score in the local comparison stamps at that separation. This is a conservative repeatability check, not a population-calibrated probability; an injected companion has the same PSF as the target and no exotic colour-dependent optics.

| Separation | Injected Ks fraction of combined light | Recovered in ≥2 frames | Recovered frame–angle combinations |
|---|---:|---:|---:|
| 0.35″ | 10% | 3/8 angles | 10/48 |
| 0.50″ | 10% | 8/8 angles | 42/48 |
| 0.70″ | 5% | 8/8 angles | 45/48 |
| 0.90″ | 2.5% | 8/8 angles | 42/48 |
| 1.55″ | 1.2% | 8/8 angles | 45/48 |

No unmodified target stamp reaches the comparison threshold at the tested separations from **0.50″ to 2.50″**. In the first three tested separations (0.15″, 0.25″, 0.35″), the same February 21 image is responsible for a peak along the same angle; other nights do not reproduce the excess at that angle, and close separations are poorly recovered even at 10% of the light. That is not a credible companion detection and does not provide a close-separation exclusion. The limits are the measured points above, not a monotone curve: the 1.2% case is less recoverable again at 2.0″ and 2.5″ because of local backgrounds and the comparison threshold. Ks flux fraction is not the optical flux fraction needed to produce the ~1% transit. These images do not exclude an anomalously blue or very close source, or an eclipsing companion to the main star. They reuse the old VISTA observations and are not another transit detection. [Image identity and injections](inventory.jsonl#L32) · [recovery summary](inventory.jsonl#L33).

## Can mid-infrared transit depths help?

The [IRSA catalogues](https://irsa.ipac.caltech.edu/data/WISE/docs/release/NEOWISE/) return **496 NEOWISE and 44 AllWISE multiepoch measurements** within 3.5″, plus **310 and 64** for the independently known eclipsing binary TIC 287084660. Convert exposure times to BJD(TDB) and test the previously frozen [Gaia/TESS clock](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md) at the same duration, checking ±2 minutes. Fit a separate zero point per mission and observing season; require out-of-window measurements and use whole-season residual signs. The target's W1 single-source fit has median reported reduced χ² ≈ **18.9**, versus **1.28** for the binary control; target W1 and AllWISE data fail even the relaxed profile and quality cuts. This flags a poor instrumental/profile match in the target field, not evidence for a new companion.

Only relaxed NEOWISE W2 provides fit coverage: **189** eligible measurements in groups with a usable baseline, **six** touching a predicted event (two fully weighted), signed depth **18.8 mmag**, conditional central 95% interval **−21.4 to +58.9 mmag**. The sensitivity replay recovers a matched **11 mmag** dip only **15.6%** of the time at its nominal local 5% threshold. The binary control recovers its known primary at **24.3 mmag** in strict W1 (25 in-window points; 95% interval 18.2 to 30.3 mmag). The candidate's infrared data can neither confirm nor exclude the optical dip and do not support a measured colour difference. [Exact counts, time coverage and fit](inventory.jsonl#L34).

## Archive checks and status

- The [published 2024–2025 SOAR tables](https://arxiv.org/abs/2605.01487) contain **5,316 resolved measurements** and **2,376 non-resolution entries**. No coordinates within 40″ of TIC 144820018; nearest entries are 2,297″ and 8,609″ away. This is absence of target coverage in those tables, not a speckle contrast limit. Older SOAR file requests from the Python environment failed TLS verification and were not used.
- The [ESO VLTI archive](https://www.eso.org/cms/data-portal.html) returns zero target entries inside 12″ in the five selected instruments; this is not a fresh radial-velocity measurement. [MAST](https://mast.stsci.edu/api/v0/) returned a completed, empty restricted HST/HLA/JWST cone, but the unfiltered query and positive controls timed out. Direct Gemini returned HTTP 403 for both target and control. The AAT’s SSA responses were flagged `OVERFLOW` even though both tables were empty, so the AAT result is inconclusive, not absence of spectra. [Catalogue and service audit](inventory.jsonl#L4).

**Decision:** retain TIC 144820018 as the strongest off-list candidate. [Three surveys recover the optical dimming](../tic144820018-skypatrol-v3-20261210/RESULTS.md). The new evidence rejects some wider same-colour blends but doesn't test separations of tens of milliarcseconds at the needed contrast; no phase-resolved velocity series was gained. Nothing was posted or requested.

The analysis used the archive search (`query_144820018_resolution.py`), SOAR and service audit (`check_144820018_resolution_archive.py`), VISTA injection test (`check_144820018_vista_blend_limits.py`) (then `--summarize`), WISE Gator retrieval (`query_144820018_neowise.py`) and infrared clock replay (`check_144820018_neowise.py`), in a fresh output directory.
