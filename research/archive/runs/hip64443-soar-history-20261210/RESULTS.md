# HIP 64443: absolute line widths disfavor the fastest twin models

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **Both slow and fast ends of the tested coeval twin family now face constraints, but intermediate rotation survives.** The new result compares the average line profiles rather than their changes over the orbit. No planet confirmed and no outreach.

## Average line shapes

Use the 13 identity-verified [CORALIE C14 nights](https://www.eso.org/sci/publications/announcements/sciann17815.html), aligned by the previously measured common shift. Compare one luminous photosphere against two near-equal-light photospheres synthesized from the [PHOENIX grid](https://arxiv.org/abs/1303.5632). Adopt temperatures and metallicities from three independently parameterized broadband/low-resolution fits to the same star, not free per-line atmospheric fits. Explore an instrumental resolving power of 55,000–65,000 (50,000–70,000 in one stress test) and additional Gaussian width from 0 to 3 km/s. The reported rotation speeds are projected *model inputs*, not separately measured rotation speeds of two real stars.

Require that both representative models match a line from the reference set; the nominal case keeps **604 absorption lines in 53 wavelength blocks**. Fit local depth, slope and centre as nuisance terms. For each of four train/test combinations, choose broadening parameters using one interleaved set of nights and wavelength blocks, then score opposite nights and wavelength blocks. Static line alignment uses one common reference, so these tests hold out broadening selection, not every aspect of extraction. Normalize to the measured line contrast and weight wavelength blocks equally. The four combinations and the atmosphere variants reuse the same spectra, not new independent observations.

| Atmosphere / resolution trial | Eligible lines | Held-out error change for any tested twin vs a single photosphere | Error change if the broader twin is at least 8 km/s |
| --- | ---: | ---: | ---: |
| DR4 with 2% optical floor, nominal resolution | 604 | −7.0% to +2.3% | +0.6% to +17.2% |
| DR3, nominal resolution | 676 | −2.7% to +2.6% | +6.6% to +13.3% |
| DR4 with correlated floor, wider resolution test | 646 | −5.2% to +2.9% | +2.8% to +15.7% |

For the nominal fastest-twin family, two of four conditional wavelength-block replay intervals include zero. The consistent direction is evidence against the tested fastest twins, not an exclusion of all stars at those speeds. Slower twins near 4 km/s (5 km/s in the wider-resolution trial) score best in the full-sample average; variants near 5–6 km/s remain close on held-out wavelengths and show no robust contradiction with the earlier phase-dependent distortion test. The tests rely on the same PHOENIX atmosphere family, a simple instrumental profile, near-equal light and approximate wavelength matching. Neither result should be treated as an astrophysical false-positive probability. [Nominal grid](../hip64443-coralie-lines-20261210/inventory.jsonl#L104) · [DR3](../hip64443-coralie-lines-20261210/inventory.jsonl#L102) · [wide resolution](../hip64443-coralie-lines-20261210/inventory.jsonl#L103) · reproduce (`check_hip64443_static_widths.py`).

## Existing resolved imaging and Gaia broadening

- Downloaded and parsed eight publisher-supplied resolved and unresolved SOAR tables: [2020](https://doi.org/10.3847/1538-3881/ac00bd), [2021](https://doi.org/10.3847/1538-3881/ac78e7), [2022](https://doi.org/10.3847/1538-3881/acedaf), and [2023](https://doi.org/10.3847/1538-3881/ad4d56). All **12,516** measurement rows parse with valid coordinates. No alias hit on LDS 436/HIP 64443/HIP 64444 or position match within 45″ of either wide component. Combine this with the earlier 2024–2025 catalogue check; this is **no identified qualifying observation in the checked tables**, not an imaging nondetection. The [USNO notes](https://crf.usno.navy.mil/data_products/WDS/int4/notes_13.html) refer to the known wide system, not an observation that rules out its inner subsystem.
- The exact ESA DR3 `vbroad` row for HIP 64443 is **7.125 km/s** with **0.974 km/s** epoch scatter and **eight** transits. The quantity is not a measurement of one component's spin: it also reflects other broadening, and [the Gaia validation](https://doi.org/10.1051/0004-6361/202243809) cautions that values at this scale can be overestimated. This row provides no clean exclusion of the model that has one fast and one slow component.
- A direct test should account for orbital phase. In the representative near-face-on [826-day luminous solution](../hip64443-joint-20261210/inventory.jsonl#L15), 30.7 mas is the semimajor axis, not a fixed separation. Its eccentricity of 0.504 gives a projected range of approximately **15–46 mas**. This is illustrative of one surviving orbit family; the revised mean spectral model has not fixed a unique binary ephemeris.

[Verified table matches and Gaia rows](inventory.jsonl#L4) · [Gaia receipt](inventory.jsonl#L3) · reproduce (`query_hip64443_soar_history.py`). HIP 64443 remains an orbit candidate, not confirmation of a new planet. An independent spectrum with a well-measured instrumental profile or a suitably resolved observation would attack the remaining ambiguity more directly than another replay of these same data.
