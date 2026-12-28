# TIC 144820018: visible-light images and the 3.41″ neighbour

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **The new optical frames do not reveal an additional plausible blend at the separations they actually test.** A repeatable westward residual is explained by the already catalogued 3.41″ neighbour; its independently measured Gaia flux is far too steady at both candidate events. The ground images are not sharp enough to rule out blends much closer to the target, and none sampled the eclipse. No confirmed new planet.

## What actually covers the target

- [Hubble and JWST at MAST](https://archive.stsci.edu/virtual-observatory): public SIA footprint queries completed with zero target rows and no overflow; the deep-field controls each reached the 60-row limit. The [CADC Hubble footprint query](https://www.cadc-ccda.hia-iha.nrc-cnrc.gc.ca/en/doc/tap/) independently gives zero rows with an 80-row capped control. ESA mirror requests showed a downtime page instead of data and were not treated as empty. [HST](inventory.jsonl#L76) · [JWST](inventory.jsonl#L78) · [CADC](inventory.jsonl#L59).
- [Euclid DR1](https://irsa.ipac.caltech.edu/euclid-archive-documentation/data-access/): zero intersecting products in the queried DR1 VIS/NISP and wide/deep mosaics and the Q1 VIS collection using ObsTAP. The independent VIS SIA query returned zero. The actual wide/deep coverage maps both exclude the target, include the southern deep-field control, and exclude the north-pole negative control. This closes the Euclid image lead for these products; it does not yield a contrast limit. [ObsTAP](inventory.jsonl#L72) · [SIA](inventory.jsonl#L74) · [coverage map test](inventory.jsonl#L38).
- [ESO](https://archive.eso.org/cms/eso-data/programmatic-access.html): zero overlap in the selected high-resolution/near-IR instruments (nine control rows), eight [VPHAS+](https://doi.eso.org/10.18727/archive/65) OmegaCAM overlaps (11 optical control rows). All eight cutouts verified a native ~0.213″ scale and target position. [Optical exposure IDs](inventory.jsonl#L65) · [near-IR/high-resolution check](inventory.jsonl#L68).
- [DECaPS DR2](https://datalab.noirlab.edu/data/decaps): five exact CCD products (g, r, i, z and Y); the core of the target exceeds the conservative saturation cut in all of them. They were not used to infer contrast or transit depth. General calibrated, DES single-epoch and NSC image services returned no results for this position, but the separate DECaPS route did find the five images, so those nulls are service-specific. [DECaPS products](inventory.jsonl#L82) · [core and exposure screening](inventory.jsonl#L56).

Use the frozen 3.9107609 d period and BJD(TDB) 2458520.704831022 zero point, with exposure midpoints derived from the verified FITS headers. The closest new optical frame is **13.90 h** from transit centre. The image data cannot provide an independent measurement of the eclipse or its colour.

## What the real pixels can test

Fit the eight unsaturated VPHAS+ target stamps with a free elliptical Moffat profile and local plane. Keep native pixels and convert injected offsets through the WCS. For each of eight position angles, inject a same-PSF source at the tested flux fraction and refit the primary. A recovery has to beat the largest matching residual score in local field stars selected by brightness and isolation, with a threshold floor of 4. Count repeated recoveries by different dates, not by filters on the same night. The table uses **four broad-band frames from three nights**, with ten control stamps. Four of the eight target frames have only one or two accepted comparison stars; runs with at least two are the formal ensemble. The six-frame optical ensemble separately includes both H-alpha images.

| Separation | Injected broad-band fraction of total light | Recovered on ≥2 nights |
|---|---:|---:|
| 0.80″ | 10% | 5/8 directions |
| 1.00″ | 10% | 8/8 |
| 1.20″ | 5% | 8/8 |
| 1.50″ | 2.5% | 8/8 |
| 2.00″ | 1.2% | 8/8 |

No unmodified broad-band frame has a matching peak below 2.0″ at the tabulated test grid. At 2.0″ three individual frames exceed threshold in three **different** directions; including H-alpha frames in the control calibration removes those single-frame exceedances. These limits apply to the planted profiles and sampled directions, not arbitrary spectrum, displacement, or flux ratios. Optical fractions here complement earlier Ks injection limits rather than supersede the much sharper [Gaia AF profile analysis](../tic144820018-af-sky-20261210/RESULTS.md). A 1.2% source could make a 1.2% loss only if almost completely eclipsed; many lower-contrast, closer or nearly coincident scenarios still escape. [Pixel-level replays](inventory.jsonl#L56) · [conditional summary](inventory.jsonl#L55).

## The western residual is the known neighbour's light

Without explicit nearby stars, the 2.8″/270° test probe crosses threshold repeatedly. This lies inside the wing of Gaia **5329091830564745600**, at **3.413″ / PA 274.47°**. Fit that star, the primary and four other known Gaia positions jointly, with a common astrometric offset and PSF, in all eight images. Adding the neighbour improves inner-stamp weighted RMS in all eight. Its fitted peak/target ratio is **2.6–5.5%**, including **3.4–3.8% in g** and **4.0–4.7% in r**, plausible for the Gaia magnitudes and colour. At the specific flagged 2.8″ location the signed residual after modelling known stars is ~**−0.2% to +0.1%** of target peak (a local projection diagnostic, not a fresh injection upper limit). [Joint fits](inventory.jsonl#L103).

The neighbour does have enough total optical flux to matter **if it eclipsed deeply and entered the aperture**. However, the [separately resolved Gaia measurements](../gaia-5329-resolved-20261208-naqq78d9/inventory.jsonl#L38) on the two relevant crossings show only **0.35% and 0.59%** losses on this star. Even pretending every photon from it entered the target aperture, those measured losses would contribute just **0.016% and 0.027%** total, versus the target's **1.008% and 1.389%**. The calibrated window geometry is stronger still: source centres clear the conservatively enlarged Gaia window by **1.85″ and 2.45″**. That is a direct check on this particular star, not on all unresolved blends.

**Decision:** retain the off-list lead. No useful mass-sensitive observations or diffraction-limited images turned up. The off-target sources this analysis tests are less viable; a near-coincident false positive, a stellar eclipse on the target, and the planet interpretation still need discrimination. No email, public posting, or new observing request.

The original-pixel analysis used image queries (`query_144820018_imaging_epochs.py`) (initial plus `--follow`), cutout retrieval (`fetch_144820018_optical_epochs.py`) (original plus `--wide`), profile injections (`check_144820018_optical_blends.py`) (`--wide`, then `--wide --action summarize`, plus `--action moc`), and known-star joint fits (`check_144820018_vphas_neighbours.py`).
