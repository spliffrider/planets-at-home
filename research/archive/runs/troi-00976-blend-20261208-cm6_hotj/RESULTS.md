# Gaia-TROI-00976: image contrast, eclipse colours, and Gaia transit centroids

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **No measured centre-of-light displacement accompanies the dip.** This makes an offset eclipsing source less plausible where the two stars' light would contribute jointly to Gaia astrometry. It does not exclude a very close eclipsing pair, a companion actually transiting the catalogue star, or an offset star whose light the Gaia pipelines handle separately. No planet confirmation or outreach.

Identity: Gaia DR4 **2232761567990029312**, TIC **467362681**. Freeze the [independently verified timing](../troi-00976-phase-mass-20261208-6rf8yn8m/RESULTS.md): 2.50168230 d at BTJD 1764.861713. This is the transit candidate, not Gaia-ASOI-00976.

## Gaia astrometry at the dips

Downloaded [Gaia DR4 epoch astrometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_astrometry.html) for the exact ID. Of 102 field transits, 83 (729 useful AF CCD samples in 53 groups) pass the basic astrometric cuts. The stricter CCD-quality selection keeps 82 field transits and 691 CCD samples. **Five** usable astrometric field transits inside the prescribed photometric window represent **four** independent visits, at a handful of scan orientations. The same five exact transit IDs also dim in measured G by ~1.08–1.22%. The sixth in-dip Gaia photometry sample had no accepted matching astrometry.

Fit position, proper motion, parallax and the colour-calibration factor, optionally adding scan-angle harmonics. The two-dimensional shift was projected separately onto each measured scan direction, scaled either by the time template or by the matching G dip. Use multiple floors (25, 55, 100 µas) on the aggregated transit errors, and a visit-cluster covariance plus nominal measurement covariance as an intentionally conservative sensitivity calculation. With the 55 µas floor and scan harmonics, the fitted east/north shift is (+0.055, −0.091) mas and improves χ² by **1.96** for two added coefficients. The stricter independent extraction and using the measured flux instead of the simple template do not give a significant shift. In signed visit-residual replays, ~15–16% of null draws reach the measured statistic. Five of 29 sampled, disjoint phase controls reach a comparable statistic; these controls are descriptive, not independent trials.

For orientation: an unresolved companion with 5.2% of the combined G light, offset by 0.1″, would displace a simple flux-weighted centroid by **1.15 mas** during a 1.2% eclipse. The all-visit fit gives an outer sensitivity scale of **~0.034″** for that blend model under the nominal noise and scan-angle settings; all floor/CCD settings range **0.025–0.045″** with the simple time template. Dropping each in-dip visit in turn can relax it up to **~0.080″**, reflecting sparse scan directions. In 12,000 sign-flip replays of the nominal residuals, a 0.020″ synthetic blend in the least favourable tested direction is flagged in 71–74% of draws at a 5% model-based null threshold; 0.030″ in 99% or more. This replay is conditional on a linear shared-window response, the observed scan angles and signs, and independent visit-block residuals. It **is not a Gaia contrast curve**: window truncation, different treatment of the overlapping star by centroiding, photocentre cancellation in a multiple system, or motion/brightness variations on other timescales can change the response.

## Pan-STARRS images and catalogue

The [Pan-STARRS DR2 catalogue](https://catalogs.mast.stsci.edu/docs/panstarrs.html) matches the target within 0.06″; its closest distinct returned source is **7.64″** away and roughly **6.8 magnitudes fainter in i** (~0.19% of the target flux in that band, not enough to cause a 1% dip even if fully eclipsed). A catalogue non-detection is not a contrast limit.

Fit the original [Pan-STARRS r, i, z stacks](https://outerspace.stsci.edu/spaces/PANSTARRS/pages/298812339/PS1%2BStack%2BImages), with native 0.25″ sampling and fitted FWHM of 1.20″, 1.15″, and 0.94″. Positive weight and finite image samples were required. The cutout masks delivered by the server have **no finite values**, so the core is not independently verified free of defects. The single-source fits show imperfect point-spread modelling. Injected replicas at 8 detector angles and re-fitted the primary centroid, width, ellipticity and background. A source contributing **2.8% of the total light at 1.25″**, or **1.3% at 2″**, cleared the nominal detection statistic in 8/8 orientations in **each** band, whereas the real secondary fits were below those respective flux fractions. At <1″, inferred positive residuals depend strongly on angle and band and flux recovery is not uniform; these data do not establish a close companion or exclude one. The finite angle grid, profile and cutout quality make these sensitivity checks, not a calibrated completeness claim.

Gaia source diagnostics: RUWE 0.9566, zero multiple-peak and flagged BP/RP blended/contaminated transits in the catalogue summary, no environment sub-source returned. Those diagnostics are reassuring but not exclusions. No covering HST/JWST or CFHT imaging was returned by the queried CADC collections; the separate MAST query timed out, so there is no general archive non-detection claim.

## Colour during the eclipse

The [Gaia matched G/BP/RP transits](https://gaia.aip.de/metadata/gaiadr4/epoch_photometry/) give 92 complete triplets with closely matched timestamps, six in the revised dip window across five independent cycles. The average BP−RP change is **+3.55 mmag** with cycle-resampled interval −6.84 to +15.72 mmag. ZTF fits at the same fixed clock give **r minus g depth +4.68 mmag**, night-resampled interval −2.18 to +11.42 mmag. Neither detects a repeatable colour change, and neither is precise enough to demonstrate an achromatic eclipse. Different colours or responses can still be hidden.

## Decision

The offset-blend explanation now has less room. **These tests do not distinguish a planet from a brown dwarf or an eclipsing system nearly on top of the target.** The [TESS tidal test](../troi-00976-phase-mass-20261208-6rf8yn8m/RESULTS.md) and [Gaia RVs](../troi-tess-expanded-20261208-oRtkTD/RESULTS.md) still do not measure a planetary mass. Preserve TROI-00976 as a high-priority candidate, with a predictive clock and a more constrained blend budget. No planet claimed.

[Astrometric fit](inventory.jsonl#L12) · [Scan-angle injection/replay](inventory.jsonl#L3) · [Image sensitivity](inventory.jsonl#L37) · [Paired colours](inventory.jsonl#L72) · [Exact Gaia epoch retrieval](inventory.jsonl#L18) · [PS1 catalogue cone](inventory.jsonl#L38).

The analysis used `check_troi_00976_astrometric_blend.py`, `check_troi_00976_astrometry_calibration.py`, `check_troi_00976_ps1_blends.py`, and `check_troi_00976_blend_colours.py` using copies of the archive inputs in a fresh run directory. Prior cutout and ZTF sources are pinned by the scripts.
