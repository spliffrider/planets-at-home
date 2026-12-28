# TIC 357497707 — Gaia DR4 eclipse colour

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

Question: do the three known faint Gaia crossings change BP−RP enough to distinguish a cool eclipsing pair from warmer blends? **No secure colour change.** A particular cool example predicts a bluer eclipse than observed, but the result depends on comparable detector settings; it does not rule out bound triples or validate a planet.

## Reuse and new products

Checked the project COVERAGE.md and RUNS.md, targets, reports and inventory.jsonl records and newer live runs by TIC, Gaia DR3/DR4 1317934702171679616, 2MASS J16260231+2933321 and crossing IDs before testing. The live [reserve](../gaia-ep-reserve-20261212/RESULTS.md) and [G test](../gaia-ep-reserve-phot-20261212/RESULTS.md) supplied the TESS ephemeris (P=3.0079037468711314 d, C=1957.9416494288644 BTJD TDB), G-only cache and exact visit selection. The existing epoch spectral download was RVS. No BP/RP epoch colour test for this target found. Reused the [TESS shape fits](../gaia-ep-reserve-shape-20261212/RESULTS.md) and [blend fits](../tic357497707-blend-20261212/inventory.jsonl#L5); XP core integration method from [another source](../tic441636652-xpepoch-20261212/RESULTS.md).

`query_colour357.py` requested only missing Gaia DR4 EPOCH_PHOTOMETRY and EPOCH_SPECTRUM_XP. Initial network failures retained; successful retry receipts and products are colour-retry and xp-retry (.json, .download). Both have the same 107 transit IDs as the G cache. G was already tested and Gaia contributed to selection; the new colours use **shared visits**, and integrated BP/RP and XP reuse photons. No clock or window retuning or independent confirmation.

## Fixed visits and controls

Times are G BTJD TDB; predictions use the separate BP/RP times. Deltas in mmag relative to each metric's matched median outside eclipse; positive colour means redder. The median of differences need not equal the difference of medians.

| Transit ID | G time | ΔBP | ΔRP | Δ(BP−RP) |
|---|---:|---:|---:|---:|
| 69822381072770604 | 857.048890 | 18.49 | 15.25 | +3.12 |
| 94773727031242924 | 1308.280628 | 6.96 | 6.49 | +0.34 |
| 104083973299786485 | 1476.646205 | 18.40 | 14.00 | +3.74 |

`check_colour357.py` → [results.json](inventory.jsonl#L6) with hashes, visit flags/times, masks, comparisons and control IDs. 97 usable visits (G ≥5 observations, valid BP and RP, both XP gates 4, window class 0, info flags zero, no masked XP samples). 79 potential controls beyond ±0.15 d of primary and half phase on both TESS clocks and >1 d from each event. Match field of view, transit processing 564 and both XP processing codes 15360: 23/23/19 comparisons (42 distinct). Controls referenced to same-group medians excluding ±1 d of themselves; 8,758 ordered trios separated by >1 d, reusing visits, not independent trials.

Mean BP and RP dim by 14.62 and 11.91 mmag; **Δ(BP−RP) +2.40 mmag** vs formal independent-error SE 2.75 and empirical trio scatter 3.73. Central 95% of control trios −7.79 to +6.71; 25.8% at least as red. Observed minus this noise envelope spans −4.31 to +10.19 mmag, descriptive only. Adding constant −5 or −10 mmag to controls puts 24% or 72% outside the central envelope. Full XP sum colour −7.20 (control −20.5…+39.8) and common core −4.75 (−20.8…+39.0) are noisy instrumental checks, not independent calibrated colours.

## Model and systematics checks

`check_colour357_blends.py` → [blends.json](inventory.jsonl#L2). Requiring also the same across-scan rate sign gives +3.26 (−6.76…+7.81; 10/13/6 controls). Matching the detector row as well as field and codes leaves only two controls per event. Dropping XP code matching gives +5.16 (−29.34…+7.82); adding row instead gives +10.29 (−30.5…+8.21; 7/4/5 controls). Two extreme control colours have different XP codes. Do not select a favourable calibration.

At actual BP and RP times, use fitted eccentric geometries and eclipsed star light fractions, with illustrative quadratic limb coefficients BP (0.55,0.20), RP (0.31,0.24), perturbed independently by ±(0.12,−0.04). Predicted mean colour changes (mmag):

| Scenario | BP/RP light fractions | Nominal | Limb variants range |
|---|---:|---:|---:|
| default-bound-270 | 0.062/0.121 | −6.54 | −6.83…−6.26 |
| flex-projected-0 | 0.264/0.239 | +1.89 | +1.48…+2.32 |
| flex-bound-270 | 0.500/0.500 | +0.47 | +0.07…+0.88 |

The cool (~3990 K) case falls outside the nominal matched shift envelope, unlike either warmer alternative. This is conditional on the fitted SED, proxy limb laws, timing and matched noise. Simple host, stellar and equal-colour diluted TESS shapes predict only +0.16 to +0.47 mmag. With three events and sparse same-row controls this comparison cannot generally distinguish those cases.
