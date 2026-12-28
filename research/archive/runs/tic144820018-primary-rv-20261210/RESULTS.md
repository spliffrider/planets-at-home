# TIC 144820018: can a star orbit the bright source at the transit period?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **A circular stellar-mass companion to the bright star fits poorly, but the existing Gaia spectra cannot rule out eccentric stellar companions or a nearly coincident eclipsing pair.** Eccentric models can fit all the velocities, including after a minimal eclipse-duration check; selecting them on part of the series does not improve predictions overall. No new planet confirmed or outreach.

## The physical test

Freeze the established [3.9107609-day photometric clock](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md), at BJD(TDB) 2458520.704831022, and assume the measured absorption spectrum comes from the bright eclipsed star. The earlier unconstrained fit allowed either radial-velocity sign. At inferior conjunction of the occulter, the bright star is on the far side of the barycentre; its velocity (positive receding) is decreasing. An edge-on circular orbit therefore gives `RV = gamma − K sin(phase)` with `K ≥ 0`. Fix the corresponding primary conjunction in the [eccentric Keplerian equation](https://arxiv.org/abs/0904.3725). Match the same exact-ID [Gaia DR4 barycentric RVS spectra and pipeline velocities](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu6spe/sec_cu6spe_intro/ssec_cu6spe_epochdataprod.html) as the [previous audit](../tic144820018-spectroscopy-20261208-5co69bbl/RESULTS.md): 12 valid spectra in 10 visits, and a 7-spectrum/6-visit subset without deblended CCDs. Convert the published TCB times to TDB. These two velocity reductions reuse the same spectra.

The 12 pipeline velocities give a signed **+0.33 ± 3.32 km/s** with a 5 km/s additional uncertainty in quadrature; direct calcium-line fits give **−1.32** and **−3.09 km/s** with the two profile families. None is a planet-amplitude detection. The table shows the change in weighted squared residuals (Δχ²) from a flat velocity model for a **100-Jupiter-mass** companion to the bright star. Positive values are worse than flat; these statistics are not false-positive probabilities.

| Data and shape | Circular | An eccentric orbit allowing ≥3.2 h |
|---|---:|---:|
| All valid, pipeline, 5 km/s floor | +10.63 | −7.33 |
| All valid, wide-line fit | +9.52 | −4.76 |
| All valid, narrow-line fit | +12.14 | −2.32 |
| No deblended CCDs, pipeline, 5 km/s floor | +6.54 | −8.49 |
| No deblended CCDs, wide-line fit | +3.58 | −5.52 |
| No deblended CCDs, narrow-line fit | +5.49 | −3.14 |

The circular comparison also disfavors 150–500 Jupiter masses by larger margins under the same assumptions. Its nominal formal bounds shift materially with the error floor and the CCD selection; do not treat them as model-independent mass limits. Exact sign flips of residual score contributions by visit have only 64 possible patterns in the 7-spectrum subset, so small-sample tail statistics are descriptive.

## Which evidence survives?

- Scan 3,265 eccentricity/orientation combinations (through e = 0.85) and fit a systemic offset. At each mass, compute exact edge-on contact times for spherical stars and remove intersecting stellar surfaces. Use the nominal Gaia bright star (1.149 solar masses, 1.123 solar radii), representative cool-companion radii based on the [empirical dwarf sequence](https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt), and an expanded-radius sensitivity check. The earlier mostly-on-target TESS solution is ~3.23 hours. Check whether each geometry can allow ≥2.8 or ≥3.2 hours at any inclination. This is a **necessary maximum-duration screen**, not a fit to eclipse shape, depth, contact topology, secondary eclipse or tidal stability.
- At 100 Jupiter masses a tested e = 0.80 orbit allows an eclipse up to **5.51 hours** when edge-on and survives that screen. Both direct line extractions accept the example selected using the pipeline velocities. Sharing spectra between the velocity extractions means that agreement across them does not independently establish eccentricity.
- Select mass and orientation only from the training visits in each of three disjoint chronological holdouts, requiring the 2.8-hour duration screen. Score withheld visits using the training offset, not a new test offset. The eccentric model makes the total test score worse by **37.32** on the full sample and **18.39** on the cleaner subset. A noiseless 100-Jupiter-mass eccentric control on these exact times is recovered in all folds, improving totals by **11.39** and **14.76**. This verifies clock and orbit plumbing, not sensitivity in realistic noise. Small samples and a large geometry grid can easily favour different models in different folds.

## Test the surviving eclipse shapes on different TESS data

Select representative orbits by Gaia velocity and minimum duration, without using TESS sector 62 or 63. Fit impact, occulting radius, epoch and one common dilution factor to TESS sectors 8, 9, 35, and 36. Compute projected eccentric motion at each quadrature time across the actual exposure, applying [quadratic limb darkening](https://arxiv.org/abs/1507.08285). Freeze all fit parameters including dilution on 62 and 63. Repeat across three aperture sizes with nominal and more permissive light, stellar radius and limb-darkening assumptions. The comparison is to a one-Jupiter-mass circular geometric model fit to the same early sectors, not to an independently measured planet mass. The minimum separation need not occur at `f+omega = 90°` at nonzero impact; the fitted epoch describes that nominal conjunction. Reevaluate the pipeline velocities at the shape-derived epoch and inclination rather than treating the two fits as geometrically identical by default.

The best tested stellar model (100–200 Jupiter masses) is **−0.19 to +2.10** weighted residual units from the circular planet model on the withheld light curves, against totals of **555–600**. The different apertures reuse pixels. At 1.65 pixels with the nominal input, for example, the 100-Jupiter-mass model's held-out score is **+2.10** vs the planet, and its Gaia velocity score is **−6.74** vs flat even after using the shape-derived geometry and epoch. Several stellar fits prefer parameters near one or more bounds. This explicitly preserves ordinary-radius, eccentric on-target examples in the primary-eclipse data, but models the occulter as opaque and does not test its predicted emitted light, secondary eclipse, or a full joint posterior. [Shape transfer and common-epoch RV check](inventory.jsonl#L4).

**Decision:** the simple heavy circular model fits poorly, but the existing observations do not measure a planet mass or show a stable stellar-mass orbit. An eccentric stellar companion can reproduce the primary eclipse under tested assumptions, and an unresolved blend also survives. Before chasing more of the same photometry, seek an independent velocity series or a predicted secondary eclipse where the existing light curves have adequate sensitivity. No new spectra were acquired, and no one was contacted.

RV script (`check_144820018_primary_rv.py`) · [Measured-input hashes, fits and controls](inventory.jsonl#L2) · Shape script (`check_144820018_primary_shapes.py`). The scripts require fresh output filenames.
