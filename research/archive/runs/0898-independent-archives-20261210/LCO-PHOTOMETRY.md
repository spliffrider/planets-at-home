# Independent LCO imaging of GaiaDR4-ULENS-0898

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**The source neighbourhood genuinely brightened. Independent Australian LCO images do not uniquely require two anomalous bumps.** These are new measurements of the public FITS pixels, not another reduction of KMTNet frames. All data here use the same LCO 1m camera kb71 and Sloan i′ filter.

The [Las Cumbres public archive](https://archive.lco.global/) yielded 9 in-event exposures (3 each April 20, 22 and 28, 2016) and 5 usable pre-event exposures over 4 nights (March 3, 7, 8, 9, 2015). Two further March frames were excluded for seeing 8.3–10.2″, much poorer than the event frames. This is not a continuous light curve. Source flux and blended flux are not separately determined by these apertures.

**Pixel verification.** The header WCS on these frames is flagged 4, effectively a telescope pointing. Blindly accepting it would have placed some apertures up to ~113 pixels off target. Solve a local affine transformation against Gaia DR3 comparison stars (same circa-2016 epoch) on **every** frame before extraction: 315–524 matches on the claimed frames, median residual ~0.16–0.44 px (0.08–0.21″). A deliberately shifted plate matches no more than 13 stars within the same 1.6 px. The field is crowded: Gaia DR4 catalogues G=18.58 only 2.79″ from the target (G=18.64) and fainter sources down to 0.76″ separation. Fixed-position aperture photometry cannot uniquely assign all light to the Gaia source.

**Independent photometry.** Compute fractional-pixel aperture sums, local sigma-trimmed annular background, field-star zero points, and check three radii (5, 8, 12 px; 2.34″–5.60″), on native images and after approximately matching Gaussian seeing to 5.2″. Reference example uses 8 px and matched seeing; 201 stable comparison stars determine its zero points. Ratios relative to March 3, 2015 are 0.97, 1.06, 0.99 over the other three reference nights and **2.38, 3.35, 3.83** over the three 2016 nights. Similar-brightness comparison stars' night-ratio MADs are **4.4%, 5.0%, 5.0%** on the event nights, not independent pure target errors. All six extractions confirm brightness substantially above the 2015 reference, though the numeric ratios change with aperture. This measures the *blend inside the aperture*, not the lens magnification of an isolated star.

**Predict the shoulder nights.** Freeze the model shape using only previous surveys. For each model and each aperture derive a new constant baseline and source-flux scale from LCO's four 2015 nights (equal weight per calendar night) and April 20, 2016 wing, then predict April 22 and 28 with no refitting. Do not copy OGLE's source fraction to LCO. The table shows observed and predicted median blended flux ratios relative to the four-night baseline for the 8-pixel matched-seeing aperture. The percentages are median *paired, per-frame* fractional residuals, not necessarily exactly the ratio of the two night medians.

| Quantity | April 22 (HJD−2450000 7501.07–7501.27) | April 28 (7507.05–7507.21) |
|---|---:|---:|
| Observed LCO | 3.38 | 3.86 |
| OGLE published smooth single lens | 3.21 (+7.3%) | 3.98 (−4.8%) |
| All-ground freely fitted smooth single lens | 3.01 (+13.3%) | 3.46 (+10.5%) |
| Two sources, KMT Australia excluded | 3.09 (+10.5%) | 3.57 (+7.2%) |
| Low-ratio binary lens, KMT Australia excluded | 3.24 (+5.7%) | 3.63 (+5.7%) |
| Free-ratio binary lens, KMT Australia excluded | 3.21 (+6.3%) | 3.60 (+6.5%) |

With the [published OGLE geometry](https://ogle.astrouw.edu.pl/ogle4/ews/2016/blg-0466.html), first-night excess varies from +4.9% to +9.7%, but the second ranges from **−6.5% to +3.7%** across reductions. Neither a formal detection significance nor an unbiased model likelihood follows from this bounded exercise. There are only two held-out nights, seeing and blended-star effects remain, the short April 20 sequence determines the source-flux scale, and a real second local excess would require measurements of its surrounding slope/valley as well as a point in the window. This supports a real event, not a companion or mass ratio.

**Where is the excess light?** Use the Gaia-registered detector-to-sky transform to put 14 frames on the same local east/north grid. Match seeing to 5.2″, normalize on a separate local ensemble (143 relatively stable stars out of 220), subtract the median of the four 2015 nightly reference images, and centroid the variable component by a local Gaussian plus background. The offsets from the Gaia source on April 20, 22 and 28 were 0.30″, 0.02″ and 0.04″. Their equal-night mean is **0.11″ from GaiaDR4-ULENS-0898**, **2.88″ from the nearly equally bright neighbour**, and 0.68″ from the nearest fainter catalogue neighbour. Changing the reference to individual 2015 nights moves a centroid by up to 0.29″ in one coordinate: the hundredths above are fitted locations, not astrometric accuracy. These images favour a brightening at 0898 rather than at the bright neighbour, without resolving a close companion/source or locating the putative foreground perturber. [Difference-image diagnostics](inventory.jsonl#L1) · code (`localize_ulens0898_lco.py`).

[Photometry and WCS diagnostics](inventory.jsonl#L2) · [held-out predictions](inventory.jsonl#L3) · [crowding field](inventory.jsonl#L114) · pixel extraction (`measure_ulens0898_lco.py`) · prediction code (`test_ulens0898_lco_prediction.py`)
