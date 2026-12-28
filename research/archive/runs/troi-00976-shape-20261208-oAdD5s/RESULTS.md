# Gaia-TROI-00976: does a blended eclipse predict the transit shape?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **The data favour the tested small-object transit over the tested large grazing or half-radius eclipses. Modest-radius blends remain viable, and transit shape does not measure companion mass. No new planet verified or outreach.** This is Gaia DR4 `2232761567990029312` / TIC `467362681`, not the astrometric candidate ASOI-00976.

## TESS shape and previously reserved sectors

Freeze the established [2.50168230-day transit clock](../troi-00976-phase-mass-20261208-6rf8yn8m/RESULTS.md), at BTJD 1764.861713. Extract the same public TESS cutouts and verify their identity, headers and hashes. Use 57 fully covered events in sectors 17, 19, 24, 25, 52 and 58 to fit each eclipse shape; reserve 37 in sectors 59, 78, 79 and 85 for evaluation. Removing an independent local linear baseline uses only out-of-transit measurements on each event. Use a robust local scatter and limit the weighting increase from cadences faster than ten minutes. Exposure averaging at each sample uses 11 quadrature points and the native cadence as its integration time (about 30, 10 or 3.33 minutes, respectively). Fits use [quadratic limb-darkened occultation profiles](https://arxiv.org/abs/astro-ph/0210099). The role of the ratio of full to total duration in limiting blends follows the geometry discussed by [Seager and Mallén-Ornelas](https://www.saraseager.com/wp-content/uploads/2020/07/SeagerMallen2003.pdf).

Fit for the occulting-to-eclipsed radius ratio `k` within the small-object range 0.045–0.15, impact parameter, total duration, a small shared timing correction, and sector-specific eclipsed flux fraction. For the alternatives, fix `k` to a series of larger values and allow strong dilution, or explicitly require a grazing geometry. Also test a circular fit with separation in stellar radii fixed by the Gaia mass and radius (a/R=4.995). Use the median trained depth scale for predictions on all later sectors. A separate comparison allows each later sector to choose its own depth, keeping shape and timing fixed. These eclipse models are not a population synthesis, and the light of additional stars is represented by constant dilution, not by explicitly evolving two luminous stars.

The small-object models fit a radius ratio of **0.095–0.097**, a total duration of **4.08–4.19 h** and an ingress of **21.6–22.5 minutes** across the three extractions. Locking the circular separation to the catalogue star also fits. If that is the host, the nominal fitted radius is ~1.6 Jupiter radii given a stellar radius of 1.71 solar radii (conditional on the geometry and dilution assumptions). The fitted speed and duration alone do not identify the host.

| Alternative, relative radius | 1.45-pixel aperture: Δ held-out loss | 2.1-pixel aperture | Flux weighted |
|---|---:|---:|---:|
| 0.16 | +1.98 [−0.16, 4.04] | −0.35 [−1.91, 1.02] | +0.81 [−2.29, 3.71] |
| 0.20 | +3.80 [0.57, 7.06] | −0.01 [−2.19, 2.11] | +2.24 [−2.65, 6.88] |
| 0.30 | +9.80 [3.92, 15.76] | +2.24 [−1.47, 5.98] | +9.41 [0.87, 17.95] |
| 0.50 | +23.25 [13.52, 33.01] | +8.16 [2.16, 14.60] | +28.25 [15.21, 42.15] |
| Grazing, 0.20 or larger | +22.46 [13.65, 31.68] | +7.42 [1.99, 13.36] | +27.77 [15.88, 40.99] |

Loss is weighted squared prediction error; positive favours the small template. Brackets are descriptive 95% resampling intervals for complete events **within** the four sectors, not independent-sector population intervals or a planet false-positive probability. The apertures reuse images. All four sectors prefer the small template to the half-radius and grazing examples in each aperture, even with separate held-out depth scales. The conditional two-template sign replays reproduce this distinction in at least 98% of draws for those profiles; they preserve within-event residual structure but assume symmetry and ignore between-event systematic correlations. The model preference for `k=0.16–0.20` neither persists in the 2.1-pixel aperture nor survives robustly across correlated extractions. The held-out shape-only result does not change this. Using different limb darkening (0.45, 0.10 instead of 0.30, 0.25) gives nearly the same narrow-aperture losses. The best-fit radius ratio is not an observational upper limit.

## Independent ZTF shape

Apply the TESS-trained shapes and fixed period/epoch to the existing [resolved ZTF observations](https://irsa.ipac.caltech.edu/docs/program_interface/ztf_lightcurve_api.html). Allow the g and r amplitudes to vary and fit a separate baseline by ZTF object ID and year. Of 1,237 usable data points, only 68 sample the footprint of the small-object profile. The difference in weighted loss is only 0.6–2.7 in the opposite direction for the tested larger profiles. This is not a robust preference for a blend; this independent light curve confirms the repeating dip but cannot adjudicate the shape at this cadence and precision.

## What survives

The two strongest constraints are now complementary: [Gaia transit centroids plus archival images](../troi-00976-blend-20261208-cm6_hotj/RESULTS.md) limit offset blends, and the TESS ingress limits some near-coincident large or grazing eclipses. Neither excludes a modest-radius eclipsing binary close enough to evade the centroid test, nor a low-mass star or brown dwarf occulting the catalogue star with a small radius. No validated planet or mass is claimed. Another analysis of these same data is not independent confirmation.

[Profile fits](inventory.jsonl#L4) · [2.1-pixel extraction](inventory.jsonl#L5) · [Flux-weighted extraction](inventory.jsonl#L6) · [Limb-darkening check](inventory.jsonl#L3) · [Event replay](inventory.jsonl#L2) · [ZTF profiles](inventory.jsonl#L7).

The analysis used `check_troi_00976_shape.py` (default, `--mode 2.1`, `--mode weighted`, and `--alternate-ld` separately), then `check_troi_00976_shape_replay.py` and `check_troi_00976_shape_ztf.py`. The archived inputs and revised ephemeris are pinned in the scripts. The Python environment needs NumPy, SciPy, Astropy and batman-package (distribution 2.5.2; its module reports 2.5.1).
