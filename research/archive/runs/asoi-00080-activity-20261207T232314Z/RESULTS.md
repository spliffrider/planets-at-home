# Gaia-ASOI-00080 — same-transit activity check, 8 December 2026 CET

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No convincing same-visit photometric explanation for the wobble.** Low-level activity could add astrometric jitter, but neither a simple brightness/colour-linked displacement nor a coherent signal at the catalogue rotation period predicts the Gaia positions as well as an orbit in the five-block test. The BP/RP colour result is much less decisive than G because of crowding. This is not a planet confirmation, and the forward orbit prediction remains fragile. No outreach.

## Matching and measurements

Gaia source 515708925243187072 (BD+63 354 B). Join [DR4 epoch photometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_photometry/ssec_dm_epoch_photometry.html) to the earlier astrometry by **exact source and transit ID** (no nearest-night matching). All 169 usable astrometric transits have a usable broadband G match. The G and astrometric mean timestamps differ by at most 4.32 seconds; BP and RP, where available, are from the same FoV passage. There are 53 original visit groups (consecutive transits separated by no more than one day); 147 transits in 43 visits have a finite positive-flux BP/RP colour. A sensitivity screen using major CCD flags and 5 robust-sigma marginal limits in BP, RP and BP−RP retains 142 transits in 41 visits; this does not remove all crowding.

Residuals are along-scan offsets from the [previous out-of-fold predictions](../asoi-00080-scan-angle-20261207T225405Z/RESULTS.md), with and without a free orbit. Larger G magnitude means fainter; larger BP−RP means redder. Whole visits are resampled for the descriptive 95% intervals (1,200 seeded draws, treating the existing out-of-fold predictions as given); these are not a correlated-noise model or discovery significance.

| Photometric variable | Matched transits | Spearman ρ vs signed no-orbit residual | ρ vs signed orbit residual | ρ vs absolute orbit residual |
|---|---:|---:|---:|---:|
| G brightness (magnitude) | 169 | −0.13 | +0.13 [−0.11, +0.33] | +0.11 [−0.05, +0.27] |
| BP−RP (quality-screened, not crowding-clean) | 142 | −0.14 | +0.11 [−0.11, +0.29] | +0.10 [−0.06, +0.23] |

Visit-average signed correlations after subtracting the orbit are +0.07 (G) and +0.08 (screened BP−RP). The faintest G quartile did have larger RMS than the brightest (63 vs 44 µas), but this shrinks to 56 vs 46 µas after the 10° neighbour cut, and the absolute-residual rank correlations do not establish a robust link. Fainter epochs could be noisier or affected by the scan geometry. Test the ability to predict the positions, not just rank the extremes.

## Does activity predict the held-out positions?

Train inside the original five time blocks. Compare unweighted RMS on held-out along-scan positions using the same measurements for each row and weighted fitting with a 25 µas floor. The brightness/colour terms include both a scalar offset and an east/north shift projected onto each scan; the colour test also allows a chromatic shift proportional to Gaia's local colour coefficient. The fixed-period model projects a sine and cosine at the catalogue 3.021-day period onto each scan axis; an evolving spot pattern need not remain phase coherent. The free orbit uses the same broad 20–5,000-day search in each fit. None of the predictor coefficients or orbital elements is fitted using a held-out position.

| Selection | Standard motion | + brightness/colour | + 3.02 d rotation only | + free orbit | + free orbit and brightness/colour |
|---|---:|---:|---:|---:|---:|
| G, 169 transits | 114.2 | 121.0 | 116.1 | 50.2 | 50.0 |
| G and screened BP−RP, 142 transits | 118.5 | 133.1 | 120.5 | 47.8 | 68.4 |
| Same colour screen + 10° neighbour exclusion, 134 transits | 120.7 | 138.8 | 123.4 | 51.9 | 111.0 |

Units µas. G-only results also remain non-predictive after the 10° exclusion or requiring at least five nominal G CCDs. Extra photometric terms do not consistently help the orbit: the G-only forward error rises from 150.4 to 188.9 µas; fits including screened colour can do better than an orbit in the forward split by jumping to very different short-period aliases at the allowed eccentricity bound, but perform worse in the five-block test. These are not a reliable orbital or rotation ephemeris.

## Important colour caveat and physical scale

The [Gaia XP crowding records](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_xp_epoch_crowding.html) have rows for 137 of the 147 matched colour transits. All 137 list the brighter star BD+63 354 A as an expected source of **untreated contamination** in BP or RP (136 BP, 134 RP); 125 of the 134 colour-screened transits surviving the 10° astrometric exclusion are still flagged. This is about the BP/RP windows, not proof of contamination in the G astrometric positions. A missing crowding row is not a clean certificate. There are too few unflagged colour transits here for a useful clean-colour rerun; archive flux estimates were not subtracted from the catalogue light curve.

Under a simple single-dark-spot estimate, Gaia's 0.013 mag typical rotation fit amplitude corresponds to about a 1.2% flux change. The archived TESS Input Catalog radius estimate (0.72 solar radii) and Gaia DR3 parallax (24.20 mas) imply an angular stellar radius ~81 µas. Putting a 1.2% flux deficit at the limb shifts the centre of light by order **1 µas**, compared with the ~93 µas photocentre semimajor axis of the uncut full-data orbit fit. This is a scale estimate, **not** a universal upper limit: net flux can remain almost constant as spot and plage effects cancel, the estimated radius may be wrong, and activity-induced instrumental effects need not be limited by the stellar radius. See [Eriksson & Lindegren on photospheric jitter](https://arxiv.org/abs/0706.1646) and [Gaia's DR4 activity analysis](https://arxiv.org/abs/2612.02744).

[Matched data](inventory.jsonl#L4) · [all correlations and model fits](inventory.jsonl#L2) · [crowding counts and scale calculation](inventory.jsonl#L3) · [successful Gaia retrieval receipt](inventory.jsonl#L8). Reproduce with `check_00080_activity.py` and `check_00080_crowding.py` in NumPy 2.5.4, SciPy 1.18.1, Astropy 8.0.2. The project originals remain unchanged.
