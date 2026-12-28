# TIC 144820018: SkyMapper adds optical blend limits, not an eclipse image

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **None of 55 archived SkyMapper exposures of the field samples the predicted transit.** Sixteen verified short exposures, including four in good seeing, nevertheless provide a new optical check for fairly bright blended stars. They cannot exclude a companion faint or close enough to cause the 1% dip. No new planet confirmed; no outreach.

## Search for an image during the dip

Use the [SkyMapper DR4 single-exposure image service](https://skymapper.anu.edu.au/how-to-access/) at Gaia DR4 **5329091830578000512** / **TIC 144820018**. It returns 55 distinct exposure IDs across **14 nights** in *u, v, g, r, i, z*; the same query returns 62 results at the survey's published comparison position near the Sombrero Galaxy. The separate exploratory TAP requests returned an error, not a null catalogue result. Convert archive shutter-start MJD plus half exposure length from UTC at Siding Spring to BJD TDB. Freeze the [Gaia/TESS clock](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md), **3.910760902 d** with reference **2458520.704831022 BJD TDB**. The nearest frame is a 20 s *z* exposure (`20210503093226-14`) on **2021-05-03 09:32:38.827 UTC** midpoint (**2459337.89972445 BJD TDB**), **3.70 hours before** the predicted centre. No frame falls within even ±2.1 h, wider than the half-duration of the ~3.1 h transit. For this 2021 exposure to reach that enlarged window by changing the period alone with the zero point fixed would require ~28 seconds per orbit at cycle 209. [Image inventory](inventory.jsonl#L5) · [phase ranking](../tic144820018-skymapper-pixels-20261210-v3/inventory.jsonl#L67).

The [Las Cumbres public footprint API](https://developers.lco.global/) returns an empty `results` array with no next page at the exact position, both for calibrated science (`RLEVEL=91`) and without reduction or observation-type filters. Its `count=1` is marked estimated and is also returned on the two comparison fields with 80 rows each, so it is not the number of frames. The unfiltered NGC 3372 check retrieves raw and reduced frames. [Calibrated result](../tic144820018-lco-20261210-v2/inventory.jsonl#L3) · [unfiltered result](../tic144820018-lco-20261210-v2/inventory.jsonl#L1) · [unfiltered control](../tic144820018-lco-20261210-v2/inventory.jsonl#L7). The [Gemini archive](https://archive.gemini.edu/help/api.html) refused anonymous access for the target and controls; no Gemini coverage conclusion. Rubin's [current data policy](https://rubinobservatory.org/for-scientists/data-policy) distinguishes public alerts from restricted raw/visit data; no claim that its images or public alerts were tested here.

## Measure the optical blend sensitivity in real pixels

For each of *g, r, i, z*, retrieve the four sharpest short exposures, selected without looking at pixel residuals. Verify all **16 FITS images and 16 corresponding pixel masks** against the retrieval receipts, metadata dates, exposure lengths, filters and target WCS. The pixel scale is about 0.50″. The most useful night, **2015-01-29**, has a fitted target FWHM of **1.15–1.28″** across the four bands and an unsaturated, unmasked core. Fit the primary, a locally varying sky and known Gaia neighbours jointly on native pixels. The model includes the already known 3.41″ western star rather than letting its profile masquerade as an extra companion.

Inject another star with **1%, 2%, 5% or 10%** of total primary-plus-injected light at each of eight position angles for each tested radius. Refit the primary shape, centroid, known-neighbour fluxes and background after every injection. Compare the projected residual to the maximum over controls at that radius, with a minimum score threshold of 3. The four-night test uses **67 fitted comparison-star appearances representing five distinct stars**; the same stars and same-night exposures are not independent. With the conservative four-night threshold, results include:

| Radius | 1% injection recoveries | 5% injection recoveries | 10% injection recoveries |
| ---: | ---: | ---: | ---: |
| 1.0″ | 0/128 | 0/128 | 0/128 |
| 1.4″ | 0/128 | 2/128 | 35/128 |
| 1.8″ | 0/128 | 44/128 | 111/128 |
| 2.2″ | 1/128 | 89/128 | 128/128 |
| 2.7″ | 0/128 | 95/128 | 128/128 |

No additional source on the original test grid exceeds the comparison threshold. Using only same-night controls on the sharpest night gives **32/32** recovery for a 5%-light star at 1.8″, but only **1/32** at 1%; the more conservative four-night result makes clear why this is not a robust blanket limit. The detection rates describe the tested positions and a same-profile point source, not a false-positive probability. The method is insensitive where a second image is absorbed by the fit for the first star's shape or centroid. A ~1%-light optical source could in principle account for a ~1% dip if it were almost fully eclipsed. These data cannot exclude that case, or a stellar companion eclipsing the main target itself. [Pixel fits, identities and injections](../tic144820018-skymapper-pixels-20261210-v3/inventory.jsonl#L65) · [control and recovery summary](../tic144820018-skymapper-pixels-20261210-v3/inventory.jsonl#L66).

**Decision:** retain the off-list lead. No fourth survey recovers the eclipse here. The images constrain a subset of bright offset blends, and timing alone rules out these SkyMapper epochs as a way to locate the actual dip. High-resolution observations in eclipse or independent mass-sensitive velocities remain the priority. No outreach.

Retrieval and timing code (`query_144820018_skymapper.py`) · pixel model and injections (`check_144820018_skymapper.py`).
