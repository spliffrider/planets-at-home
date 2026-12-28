# TIC 297211249 / NOI-106050: projected rotation and finite spots

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Still a candidate.** The extra broadening relative to four narrower K stars is small. This disfavors adopting an edge-on, rapidly rotating star with otherwise similar lines. It does not bound the equatorial speed tightly: two high-latitude regions viewed near the stellar pole can still give similar HARPS velocities. The [existing candidate](https://github.com/eumemic/exoplanets/blob/main/candidates/ephemerides.csv) is not a new unreported transit. No outreach.

## Relative line widths

ESO retrieval (`query_noi106050_width.py`) · analysis (`check_noi106050_width.py`) · [profiles, input identifiers and hashes](inventory.jsonl#L32) · [previous target reductions](../noi106050-direct-20261211/RESULTS.md). High S/N public HAM S1D comparisons with K5 pipeline mask, four post-2015 templates plus one 2006 control. Same spectrograph, not identical hardware eras. Align in stellar frame, fit one global small shift, fit continuum, tilt and depth per 4 Å interval in the 4300–6700 Å target selection. Scan linear limb-darkened rigid rotation convolution of a reference spectrum. These are **additional kernel speeds** in km/s, not absolute v sin i; the templates include rotation, instrumental and atmospheric broadening. 40 Å block resampling does not include that uncertainty.

| Template | K5 FWHM | Extra speed, u=.65 | 95% block span | Early / late | HD 189733 check |
|---|---:|---:|---:|---:|---:|
| HD 85512 | 6.07 | 1.5 | 1.3–1.6 | 1.4 / 1.5 | 3.5 |
| HD 40307 | 5.96 | 1.5 | 1.4–1.7 | 1.5 / 1.5 | 3.3 |
| HD 192310 | 6.04 | 1.6 | 1.3–1.9 | 1.6 / 1.6 | 3.3 |
| HD 215152 | 6.05 | 1.2 | 1.1–1.4 | 1.2 / 1.2 | 3.2 |

Target median K5 width 6.41 km/s. Varying limb coefficient .4–.9 gives full-region speeds 1.2–1.6. Red only reaches 2.8 at u=.65 with HD 192310 (weakest matching spectrum). Grid recovers 2, 3 and 5 km/s added to the same templates plus Gaussian noise, within 0.1 at u=.65. HD 189733 values resemble the ~3.3 km/s transit-chord reference in [Cegla et al.](https://wrap.warwick.ac.uk/id/eprint/147086/1/WRAP-Rossiter-McLaughlin-effect-reloaded-probing-3D-spin-orbit-geometry-Cegla-2016.pdf#page=9); differential rotation and spectral mismatch prevent absolute calibration. [HARPS resolving power](https://www.eso.org/sci/facilities/lasilla/instruments/harps/overview.html) corresponds to about 2.6 km/s per resolution element, warranting caution about small differential values.

## Finite spot stress test

Code (`check_noi106050_finite.py`) · [audited models](inventory.jsonl#L6) · [previous brightness test](../noi106050-rotation-20261211/RESULTS.md). Replace point deficits by surface integrals of circular caps. Single spot at P or two at 2P (same latitude or antipodal), equatorial speeds 8.44 or 4.22 km/s assuming 0.7575 solar radii. Do not equate observed extra width with absolute projected speed: test illustrative caps from 1.6 to 3.6 km/s. Sample inclination every 2.5°, latitude and phase every 5°, radii 5–30° and contrasts .35/.65/.90. Re-evaluate winners at higher quadrature resolution and exact observed phases; objective agreement within 0.2. First-order missing local Gaussian line, normalized for surviving flux. RV costs plus contemporaneous ground photometry costs relative to a flat baseline; shape diagnostic separately, as it uses the same photons.

- Fixed circular orbital sine + flat brightness: 9.44. Under a 2 km/s cap, best single spot 18.25; best antipodal pair 28.72.
- Two equal 20° radius regions at +65°, 180° apart, inclination 25°, period 9.0817 d, projected speed 1.78 km/s: 8.42 RV + 4.64 photometry = 13.06. Predicted line shape not clearly excluded (scale 0.58, night sign scale 0.76); projected K 30.59 m/s. Requires 90% contrast, up to 19.9% of the unspotted flux hidden but only ~0.52% varying peak-to-peak. A smaller 15° pair at 1.44 km/s still scores 14.81 and projects to 26.20 m/s.
- Not a posterior or proof of activity. Region lifetimes, temperature dependence, spectral mismatch, convection and actual spot area priors not modelled. The high-contrast large regions especially stress the linearized line model. Starspots producing RV variations do not on their own explain the transit.

## Calcium check

Extraction (`check_noi106050_calcium.py`) · [nightly measurements](inventory.jsonl#L2). Using triangular 1.09 Å H and K windows and 20 Å continuum windows following [Lovis et al.](https://api.repository.cam.ac.uk/server/api/core/bitstreams/b3733c53-08bc-47a1-bf02-efd976e898f9/content#page=4), five of twelve nights have at least one non-positive core flux. Raw ratio of summed band means 0.331, night bootstrap 0.193–0.470, overlapping most controls. Not calibrated S or log R'HK. Insufficient for a quiet-star claim. An independent season of phase-predicted velocities remains the more decisive test.

Run retrieval, width, finite, calcium in that order with fresh OUT. Existing result files are protected.
