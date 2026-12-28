# TIC 441636652 — is a short-period stellar companion viable?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. Gaia DR4 1137605346288223104 = 2MASS J08162455+7712290. No emails or announcements. Checked COVERAGE, RUNS, targets and inventory by IDs, aliases and model names, plus newer results outside that log. [First fit](../gaia-ep-subthreshold-20261212/RESULTS.md), [stellar scale](../tic441636652-star-20261212/RESULTS.md), [colours](../tic441636652-blend-20261212/RESULTS.md) and [velocity and shape examples](../tic441636652-motion-20261212/RESULTS.md). Use the same 57 Gaia RVS transit IDs and TESS sectors 20,26,40,47,53,73,74. No extra observations. No additional confirmation from reprocessing.

Questions and planned tests: can a low-mass single star of a plausible radius eclipse the dominant star at 3.97196 d and hide its Doppler motion? Would the fine structure of the **out-of-eclipse** brightness at periastron betray it? Previously the radius was unconstrained by mass, with a circular harmonic test and free eccentric examples. Use solar-composition BHAC15 radii as scenarios, not precise evolution constraints. Test the previous examples (dr4-6 and dr4-4 in particular) without optimizing their phases. Prefer PSF + core; check early aperture and late pixel reductions separately. Mask both conjunctions, include time baselines; check injection response and correlated errors. Primary is the brighter star. An unresolved background binary and the double-period scenario are separate questions.

### Reuse and sensitivity checks

Input frame/visit lists and hashes in the [TESS archive](../gaia-ep-subthreshold-20261212/RESULTS.md) and [Gaia spectrum test](../tic441636652-motion-20261212/inventory.jsonl#L5). The calibrated TGLC light curves may filter an eccentric signal. Compare **uncalibrated** PSF flux from the same files (not a new observation) and the existing late-sector pixels. Add and subtract one predicted tidal curve before the current detrending, repeating both masking and weighting. This checks downstream recovery, not the upstream instrument response. Inspect seasonal omissions and weaker tides. This is a stress test of the fixed models, not another confirmation.

### Follow-up on a surviving example (chosen after the scan)

Audit the DR4 e=0.60, ω=205° fit. Selection was post-hoc: of 40 DR4 trials with a primary-shape penalty <6 units and velocity loss <6, it alone has a nominal tide mismatch <2 conditional errors. These metrics are not a joint likelihood. Reuse spectral group signs and moments from [the circular simulations](../tic441636652-motion-20261212/inventory.jsonl#L7) for a **different injected velocity as a function of time**, and the existing 40 primary windows, full light curves, and secondary fitter for the predicted eclipse at phase 0.162. Can earlier sensitivity at circular K=9 km/s be transferred to this geometry? Also test the downstream response for this geometry and 10% larger radii at fixed mass–temperature relation. Do not combine with the original tests as new observations.

### Which spectra matter?

The post-selection residual simulation for e=0.60, ω=205° shows different sensitivities in calcium and weaker lines. Use the same local projected spectral products to re-fit the two hypotheses (moving vs stationary) omitting each visit and each calcium line, then learn the systemic velocity, shared line width and depth excluding a whole visit at a time and score on only that visit. The previous circular-motion jackknife did not test these specific phase tracks. Record time, transit IDs, calibrated fit sensitivity and the leverage of extreme-velocity groups. This does not restore a blind test.

## Results

**The e=0.75 example is a poor match; other stellar explanations remain open.** See the [superposition test](../tic441636652-triple-20261212/RESULTS.md), [double period](../tic441636652-double-20261212/RESULTS.md), [independent photometry](../tic441636652-otherphot-20261212/RESULTS.md) and [infrared limits](../tic441636652-irpixels-20261212/RESULTS.md).

### Physical scaling

Model retrieval (`fetch_441636652_evolution.py`) · [source and SHA-256](inventory.jsonl#L4) · [BHAC15](https://perso.ens-lyon.fr/isabelle.baraffe/BHAC15dir/) · fits (`check_441636652_physical.py`). Interpolate radius and temperature linearly versus mass at 4 Gyr (DR4 FLAME age ~3.9 Gyr under single-star assumptions). At 80 and 100 Jupiter masses obtain 0.094 and 0.119 solar radii; at 2 and 5 Gyr these remain within 0.001 solar radii. The unconstrained DR4 e=0.75, ω=225° example required 0.141. With the nominal radii those two mass choices increase the robust primary cost by **267 and 65**, respectively, versus the 1 Jupiter mass free-radius reference. Age, metallicity, irradiation and activity are not fitted. A 10% radius enlargement at fixed model temperature is a stress test, not a population bound. A blackbody photon sum over 600–1000 nm approximates the faint companion’s dilution only.

Re-fit the 40 shared TESS primary windows with the previous cadence and limb darkening, varying epoch, period, impact and mass (0.075–0.165 solar), then compute the Gaia velocity profile at that conjunction and inclination. Negative RVS differences favour stationary spectra. Compare **separately**; the two scores are not calibrated together. [Example fits](inventory.jsonl#L5) with DR4 host:

| e, ω (°) | Fitted mass (Jupiter) | Radius (solar) | Change in primary cost | RVS gain | Tidal coefficient, expected 1 |
|---|---:|---:|---:|---:|---:|
| 0, 90 | 113.2 | .133 | +4.36 | −14.19 | poorly constrained |
| .35, 225 | 117.2 | .137 | −1.12 | −10.74 | poorly constrained |
| .50, 240 | 123.3 | .143 | −0.94 | −9.24 | −0.34 ± 0.52 |
| .65, 210 | 114.4 | .134 | −0.77 | −2.85 | +0.06 ± 0.26 |
| .75, 225 | 121.0 | .141 | −1.58 | −0.31 | −0.16 ± 0.18 |

### Orbital light outside eclipse

[Previous examples unchanged](inventory.jsonl#L6) · [recovery tests](inventory.jsonl#L9) · code (`check_441636652_transfer.py`). Use a static [heartbeat](https://academic.oup.com/mnras/article/534/1/281/7754187) approximation normalized to the previous circular amplitude. With q the mass ratio, r in host radii and f true anomaly, fractional tide = (2/3) × 1.3 q [1−3 sin²i sin²(f+ω)] / r³. Subtract the beaming prediction −4 RV/c; try changing the tide multiplier to 0.8, no beaming and Lambert reflection with albedo 0.5. This is not a full dynamical tide, binary light synthesis or an estimate of tidal survival. The model may be poor at very close periastron.

Average templates over each cadence. Within ±1.6 days of primary remove ±0.125 days about primary and the larger of ±0.085 days or half duration +0.035 days about secondary. Project out a linear trend per cycle and sector; clip beyond 6 robust scatter units and weight by local scatter. Error is the larger of formal and delete-cycle jackknife estimates. Neither upstream filtering nor time correlation across cycles is fully described.

Original 80 Jupiter mass dr4-6 predicts extrema −6,010 and +2,886 ppm including masked phases. In 42 cycles the scale outside eclipse is **−0.196 ± 0.260** (not a negative physical tide); early PSF +0.123 ± 0.367, late pixels −0.384 ± 0.362. Raw PSF + late pixels −0.177 ± 0.257, sector deletion range −0.284 to −0.104. Signed injections recovered 98.2–99.7% in the two combined reductions. The corresponding 121 Jupiter mass fit above gives raw + late −0.142 ± 0.175. The less extreme dr4-4 original example gives +0.114 ± 0.361; weakening the tide gives +0.186 ± 0.587. **Conditional mismatches, not exclusion significances.**

### An orbit that is harder to reject

[Grid](inventory.jsonl#L7): 368 DR4 and 411 DR3 geometries pass a rough 3.30 h edge-on duration cut. Coarse e sampling to 0.8, angles every 15° below e=0.5 and 5° above. Evaluate the brightness prediction for shape cost increase <10 and velocity gain >−12, plus specified examples (165 DR4 and 123 DR3). Of the 40 DR4 trials with both penalties <6, only e=0.60, ω=205° also comes within 2 nominal errors of the expected tidal brightness. None of the 45 DR3 equivalents does. Grid counts are descriptive, **not** rejection odds, a posterior or an exhaustive scan.

[Selected alternative](inventory.jsonl#L3) · code (`check_441636652_alternative.py`). At 113.17 Jupiter masses, 0.1328 solar radii and 3.63 h primary duration, this fit has shape cost change −0.66 and tidal scale +0.47 ± 0.33 (+0.37 ± 0.33 for uncalibrated PSF + pixels). At phase 0.16197 the 2.20-hour secondary would be roughly 0.51 parts per thousand; TESS gives +0.31 ± 0.91, ZTF −0.89 ± 2.69 mmag. Not decisive. The velocity semi-amplitude would be 15.64 km/s; 57 visits span −23.71 to +7.13 relative to systemic. Repeating earlier sign resampling at this track recovers it in 92.5% and 63.1% of trials for widths 11 and 20 km/s (5% simulated null threshold). Only ~0.2–0.8% of matched single-template trials score as poorly as observed; weaker lines alone give 34–57%. These figures assume the chosen model, correct line shape and symmetric residuals, not an absolute probability. A 10% inflated radius gives a similar shape at 101.73 Jupiter masses.

[Leverage](inventory.jsonl#L8) · code (`check_441636652_leverage.py`). Full-band Δ −5.05, −7.05 to −2.11 removing any one visit. Removing 850, 854 or 866 nm in turn gives −2.55, −4.17, −3.80. Calcium alone −3.90; weaker lines +1.12. Excluding both a visit and the 850 nm line can reverse the sign. Equal transit weights −3.96, first-difference noise weights −11.62 on a different effective scale. Training on all other visits and scoring each held visit gives a total −5.99, with 19 of 45 preferring motion; visit 44 alone contributes −3.10. **Tension, not a mass bound.** No new radial velocities or exclusion of a diluted binary.

Original analysis sequence · fetch_441636652_evolution.py, check_441636652_physical.py (phase, contrast, grid), then transfer, alternative and leverage scripts. All products use exclusive writes. The common ephemeris and selected examples make these related checks, not independent evidence.
