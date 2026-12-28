# TIC 441636652 — a co-distant binary plus a brighter third star

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026 CET. **A circular hierarchical triple fits poorly in these trials. An eccentric one can reproduce the primary eclipse, but matching the combined colours requires more assumptions than for a single star.** No triple detected, no planetary mass established. This screen does not determine the outer orbit, frequency or lifetime of such systems.

## What changed

Checked the project COVERAGE/RUNS, targets, reports and inventories and newer live runs by TIC, Gaia DR3/DR4 **1137605346288223104**, 2MASS J08162455+7712290, UCAC4 837-009670, APASS 60872485 and WISEA J081624.58+771229.1. The [superposition model](../tic441636652-triple-20261212/RESULTS.md) allowed different distances. The [twin test](../tic441636652-double-20261212/RESULTS.md) required two similar eclipses at twice the period. The [primary-host test](../tic441636652-physical-20261212/RESULTS.md) put the occulter around the dominant star. Here, at **3.97196 d**, constant star C is brighter than eclipse host A. Small dwarf B passes in front of A. All three have **one parallax, one extinction column**, and dilution fixed by their model fluxes.

Same [40 TESS events](../gaia-ep-subthreshold-20261212/RESULTS.md): 23 TGLC PSF in sectors 20, 26, 40, 47 and 17 core TESSCut in 53, 73, 74; 60 unusable. Same [stellar data](../tic441636652-star-20261212/RESULTS.md), [ZTF and Gaia visits](../tic441636652-blend-20261212/RESULTS.md) and [57 spectra](../tic441636652-motion-20261212/RESULTS.md). No new observations, downloads or outreach. Apertures share pixels. Gaia informed selection.

## Fit and calibration

Code (`check_bound441.py`) · [empirical fits and input hashes](inventory.jsonl#L4) · [same-age fits](inventory.jsonl#L3). Use [Pecaut & Mamajek's cached 2022 dwarf sequence](../ross196-light-budget-20261208-CTe1L3/inventory.jsonl#L12), interpolating masses, radii and magnitudes with the earlier TIC-8 colour conversion. C ≥ A in mass, C ≤ 1.4, A 0.54–1.18, B 0.09–0.46 solar. Fit G, BP, RP, J, H, Ks and parallax 0.754832 ± 0.012937 mas. T is derived and omitted from the score. Use the same single-dwarf fit to measure the typical model mismatch.

Minimize the earlier robust TESS score plus squared magnitude residuals scaled by 0.05 mag and squared parallax residual in formal errors. These are **sorting weights**, not a calibrated likelihood: empirical colours, temperature, extinction and radius errors are correlated. Repeat selected cases at 0.10 mag. Keep earlier event baselines, noise estimates, limb darkening (0.30,0.25), seven sub-samples per exposure. Fit epoch, period, inclination and, when allowed, eccentricity to 0.55 at selected ω. Three starts per triple; local optima, not exhaustive. Report TESS cost differences separately against the [small-disk PSF host](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714), where positive is worse. Magnitude RMS covers the six fitted bands.

| Model | Single RMS | Triple RMS | Parallax offset (σ) | e, ω | TESS Δ |
|---|---:|---:|---:|---|---:|
| Nominal extinction, circular | .041 | .089 | −3.47 | 0 | +41.51 |
| Nominal extinction, eccentric | .041 | .057 | −1.65 | .413, 270° | +3.01 |
| Flexible extinction, circular | .020 | .073 | −3.33 | 0 | +46.25 |
| Flexible extinction, eccentric | .020 | .056 | −0.87 | .369, 270° | −0.82 |
| Flexible extinction, 0.10 mag weights | .020 | .066 | −0.30 | .347, 270° | −1.77 |
| Flexible radii, circular | .018 | .090 | −4.00 | 0 | +32.27 |
| Flexible radii, eccentric | .018 | .019 | −0.22 | .423, 270° | −1.69 |
| Flexible radii, off-axis | .018 | .030 | −0.67 | .550, 225° | −1.38 |

Nominal extinction uses DR4 GSP-Phot A_G=0.2126 mag and its BP/RP/JHKs values. Flexible = 0.5–1.5 times that column. The single-star estimate is not an independent dust measurement. The nominal-radius eccentric fit with free extinction hits 0.5, while the single dwarf hits 1.5. The triple has BP +0.072 mag too faint and Ks −0.095 mag too bright. Its 0.77-solar-mass host supplies 17% of T and only 12% of BP. Eclipsing near apastron allows a longer dip at this high density. A shortfall in blue light is a real test of this hypothesis.

The radius stress test varies all three radii together by up to 10% at fixed temperature, scaling light by radius squared. The 270° triple reaches **both lower bounds**: radius factor 0.90 and extinction factor 0.50. It requires masses C/A/B = 1.098/0.860/0.161 solar and radii 1.036/0.717/0.176 solar. A supplies 22.2% of T. The 4.01 h primary is 15.49 ppt. Replacing early PSF with aperture gives Δ −4.37 and e=.444 on these shared observations. This common radius offset is an illustrative systematic, **not an evolutionary solution**.

For comparison, tie all three stars to the [cached BHAC15 grid](../tic441636652-physical-20261212/inventory.jsonl#L4) at 1, 2 and 4 Gyr. Use its native radii, temperatures and JHKs; interpolate empirical T/G/BP/RP minus J at that temperature. No radius adjustment. Restrict C to ≤1.2 and B to ≥0.1 solar masses. Circular fits cost +51 to +61. With ω=270°, e=.356–.420, TESS Δ −1.68 to +0.52, but RMS **.053–.063 vs .018–.020** for single stars. The models are approximate, especially the optical transformation and metallicity. This is a check on the radius freedom, not a population exclusion.

## Other checks on selected examples

Code (`check_bound441_checks.py`) · [TESS secondary, Gaia and mixed spectra](inventory.jsonl#L2) · [ground-band comparison](inventory.jsonl#L6). Do not combine these scores with the earlier evidence as if new observations.

- **Colour in eclipse.** At the same two G transits 45192728021705681 and 51341184733294677 (17.55, 18.18 mmag; out-of-window scatter ~1.87 mmag), the small-disk benchmark predicts 15.41, 17.14. The nominal-radius flexible-extinction triple predicts 13.22, 14.80 and the radius-adjusted 270° one 14.26, 15.88. The latter requires eclipse-host light fractions 0.229 ± 0.029 in ZTF g and 0.213 ± 0.026 in r at fixed TESS shape and clock. Its BP and T fractions are 0.185 and 0.222. BP is **not** ZTF g. The data tend to prefer less blue dilution, without a decisive colour veto. Use quadratic coefficients (.42,.20) in G and r, (.55,.20) in g. Same ZTF quality and season offsets as the twin shape check, formal or whole-night error, whichever is larger. The identical procedure on the small-disk template requires 1.026 ± 0.131 and 0.954 ± 0.116, consistent with the unit scale.
- **Secondary.** Full occultation of B in the 270° radius-adjusted case predicts 0.85 ppt at phase 0.5; for 38 events obtain −0.06 ± 0.68 ppt using PSF + core but +1.85 ± 1.00 using alternate apertures. The nominal-radius flexible case predicts 1.31 ppt vs −0.15 ± 0.67 and +1.90 ± 0.91. The 4 Gyr case predicts 2.08 vs −0.11 ± 0.69 and +1.94 ± 0.99. Tension depends on extraction.
- **Gaia RVS.** Tie C and A to one systemic velocity, not independent velocity searches. Use the prior mixture projection (`check_441636652_mix.py`), TESS flux shares, neglect B lines, use the same 6000 K template as a proxy for both stars. Vary systemic velocity and stationary width, fit shared line scale. For the 270° radius-adjusted case (K_A=23.62 km/s) gains vs stationary are −4.76/−2.99/−0.01 at moving widths 11/20/40 km/s. The broad width is a stress test, not a measured rotation. A moving host has some tension under narrow lines, not a clean exclusion.
- **An off-axis example.** The 225° radius case predicts G losses 15.25, 16.92 mmag and secondary 0.56 ppt at phase 0.2395 vs +0.13 ± 0.59 and −0.31 ± 0.84. Its RVS scores are −2.29/−2.93/−2.64. This requires e near the grid ceiling and the radius reduction. Survival and occurrence at such eccentricity are untested.

This is conditional on unresolved light mixing, not proof the stars share a bound orbit. No external separation, coeval metal-rich isochrone, dynamical stability, tidal evolution, independent extinction constraint, passband calibration or blend probability inferred. Reproduce in a fresh run directory: `check_bound441.py fit`, then `coeval`; `check_bound441_checks.py` without arguments, then `optical`. Both check stages replayed identically.

## Follow-up — does dilution predict the ZTF colours?

**Modest tension for the cooler 270° case; no useful exclusion of the warmer 225° case.** The previous optical check allowed independent g and r amplitudes and noted that BP is not g. The new question is whether the *relative* g, r and i light fractions predicted by these two [same TESS models](inventory.jsonl#L4) disagree with the observed eclipse after allowing for limb darkening. These are the same examples used in the [outer-orbit test](../tic441636652-orbit-20261212/RESULTS.md). Rechecked project coverage, targets, reports, inventories and newer live runs. The [sky coincidence study](../tic441636652-alignment-20261212/RESULTS.md) concerns unrelated stars. No new observations. Code (`check_bound441_colours.py`) · [input digests, fitted fractions, covariance and sensitivity grid](inventory.jsonl#L5).

Use the [same ZTF exposure IDs](../tic441636652-blend-20261212/inventory.jsonl#L2); the i observations already contributed to the centroid check. Keep orbital geometry, clocks and T light shares fixed. Model primary eclipses only, integrating five samples per exposure. Fit each host light share as the multiplier of the fraction blocked on that star, converted to magnitudes. Fit object-by-year offsets, out-of-eclipse scatter floors and common 6σ cut as before. Use 1,158 g / 1,260 r / 254 i measurements, with 58/57/17 or 54/54/17 overlapping the two model eclipse windows. Propagate same-night covariance between bands from the fitted residuals, flooring the diagonal at the formal variance. The diagnostic permits a fitted multiplier above one.

| Orbit | Predicted host fractions g / r / i | Required by ZTF g / r / i | Colour mismatch |
|---|---|---|---:|
| Single-star reference | 1 / 1 / 1 | 1.026 ± .131 / .954 ± .116 / .953 ± .278 | 0.21 |
| 270°, 5170 K host | .170 / .206 / .224 | .226 ± .029 / .210 ± .025 / .213 ± .059 | 3.17 |
| 225°, 5550 K host | .344 / .365 / .375 | .384 ± .049 / .357 ± .043 / .358 ± .100 | 0.78 |

Colour mismatch = squared residual in inverse covariance after fitting **one common scale** to the three predictions (two independent contrasts). Before scale adjustment: 0.26, 4.18, 0.85 respectively. For the 270° case the predicted g/r host fraction ratio is 0.82 versus 1.08 ± 0.19 from the data. A second reduction adding per-object trend, airmass and sidereal-day harmonics gives colour mismatches 0.28, 3.33, 0.88. These scores assess colour, not overall goodness of the three orbit fits. Full weighted squared residuals using fixed predicted amplitudes, including shape differences, are 2946.24 / 2948.07 / 2944.67. There is no clean model separation.

Use photon-weighted [cached PHOENIX spectra](../hip64443-coralie-lines-20261210/inventory.jsonl#L71) and [hotter templates](../tic144820018-full-rvs-20261211/inventory.jsonl#L5) interpolated in temperature at solar composition and log g 4.5, Planck spectrum for faint B. Normalize each component to its previously fitted contribution through the [cached TESS v2 response](../tic144820018-eccentric-secondary-20261210/inventory.jsonl#L158). Use a common illustrative extinction law proportional to wavelength⁻¹·². Exact ZTF response curves were not found locally; approximate bands by 410–545, 560–700 and 710–870 nm, shift all edges ±15 nm, and also try Planck spectra alone. No photometry of the other stars was used.

Illustrative quadratic limb-darkening coefficients (g, r, i) are (.64,.15), (.48,.21), (.37,.23) for 270° and (.59,.18), (.45,.21), (.34,.24) for 225°. Also vary each band independently by ±(.12,−.04), not calibrated atmosphere uncertainties. Across these and the spectral variants the 270° mismatch spans 1.70–4.46 and 225° spans 0.32–1.32. The epochs, models and sensitivity checks overlap. No false-positive probability or rejection significance follows. Offline replay of `check_bound441_colours.py` reproduced the saved output.
