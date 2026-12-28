# TIC 144820018: calibrating the Gaia eclipse centroid test in actual CCD windows

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **A close off-target eclipse is constrained in some geometries, but there is no single exclusion radius.** At the measured ~1% loss, a displaced same-profile source moves the fitted centroid least when nearly coincident or when far enough into the profile wings. The earlier linear photocentre comparison cannot capture that. No mass measured or new planet confirmed; no outreach.

## Replay the two in-eclipse windows

Use the exact Gaia source **5329091830578000512** and the [positions, transit IDs and calibrated G depths already checked against the frozen Gaia/TESS clock](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md). Test the [public Gaia AF detector samples](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), not an oversampled rendered JPEG. Retain the eight and seven usable 18-sample AF2–9 windows. Fit a sampled core-plus-wing profile and independently a two-Gaussian profile integrated across each sample. Both allow background, slope, centroid, width, wings and amplitude to vary. Restore the light lost during each eclipse at a grid of along-scan offsets, using the remaining source's same fitted profile and the observed loss as a fraction of pre-eclipse flux. Refit at each tested injection, keeping the original pixel weights fixed. Repeat with synthetic losses in matched off-event windows (same telescope, row, gate, and common CCDs); collapse to one median per transit. The two events, not their individual CCDs, are the units of comparison.

| In-eclipse Gaia crossing | G loss | Matched comparison crossings | Position shifts after restoring flux at +50 / +100 / +200 mas along scan |
| --- | ---: | ---: | --- |
| 21964643420387161 | 1.008% | 8 | +0.40–0.41 / +0.41–0.46 / +0.16–0.20 mas |
| 109547451436517193 | 1.389% | 2 | +0.61 / +0.70–0.71 / +0.24 mas |

The off-event loss injections at +50 mas move the fitted centre in the opposite direction by **0.39–0.42** and **0.58–0.64 mas**, respectively. At +200 mas a literal total-light centroid would instead move by roughly **2.0 and 2.8 mas**, about an order of magnitude more than measured in these refits. This matters when comparing to the published [Gaia epoch positions](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_astrometry.html), which are fitted positions, not complete-window light moments. Neither profile reproduces Gaia's full calibrated image-parameter determination. Its absolute centroid can differ from our local refits by more than the candidate displacement; the refits calibrate a *differential response*, not an independent measurement of the astrometric residual.

## How much sky does the centroid null actually test?

The two transit positions remain just **−0.026 and −0.015 mas** from an astrometric solution trained on off-event scans. To test a single fixed origin for the lost light, project 360 directions through the two scan angles (about 167° and −60°), use the measured depth in each, and compare the predicted residuals to those published offsets. The table shows the fraction of directions exceeding the nominal two-dimensional χ² threshold of 5.99. The errors include formal centroid uncertainty, the observed out-of-eclipse scatter and either a 0.10 or 0.20 mas additional floor (total ~0.117 or ~0.209 mas per crossing). The added floors are sensitivity scenarios, **not** known eclipse-specific uncertainties. Eight matched visits, and especially two for the second eclipse, cannot provide a reliable empirical tail probability. The angular fractions are geometry and model checks, not probabilities of a planet.

| Sky offset of the lost light from the in-eclipse centre | Above threshold at 0.10 mas floor | Above threshold at 0.20 mas floor |
| --- | ---: | ---: |
| 20 mas | 31% | 0% |
| 40 mas | 89% | 37% |
| 70 mas | 100% | 77–78% |
| 100 mas | 100% | 92–94% |
| 160 mas | 100% | 85–92% |
| 200 mas | 98–99% | 48–52% |
| 350 mas | 52–53% | 26–28% |

These are offsets of the light removed, not necessarily the actual separation of two stars contributing comparable light. Modest relative motion, an anisotropic or colour-dependent optical response, or light split among components can change the test. The [out-of-eclipse companion image search](../tic144820018-af-sky-20261210/RESULTS.md) separately pressures bright-enough wider sources; it uses the same Gaia detector family and its sensitivity cannot be multiplied by these angular fractions. Neither test excludes a very close eclipsing binary or a stellar-mass body transiting the named star. The useful next evidence remains phase-separated spectroscopy or archival sub-arcsecond imaging with demonstrated sensitivity to the surviving scenarios.

Original analysis sequence · script (`check_144820018_eclipse_centroid_pixels.py`) and [version 2 machine-readable replay](inventory.jsonl#L2), including exact input SHA-256, event depths, projected displacements and matched-controls. This supersedes `centroid-restore.json` (which used positive restorations instead of negative injections for off-event controls).
