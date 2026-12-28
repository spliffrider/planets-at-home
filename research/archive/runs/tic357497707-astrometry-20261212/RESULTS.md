# TIC 357497707 — Gaia DR4 position during the three eclipses · 12 December 2026

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No unusual displacement.** The two deepest fades have nearly orthogonal scan axes (83.14° acute angle). With linear flux weighting and measured G losses, the reference fit places the eclipsed light at **(−1.27 east, +2.29 north) mas** relative to the pre-dip photocentre. The nominal joint ellipse extends at most **16.83 mas** from that centre. This is a blend diagnostic, not validation or an absolute exclusion.

## Prior and shared data

Checked project COVERAGE, RUNS, targets, reports and inventories and newer live files by TIC, Gaia IDs, aliases, times and crossing IDs. TIC 357497707 = DR2/3/4 1317934702171679616 = 2MASS J16260231+2933321 = UCAC4 598-055152 = APASS 47272474; [other aliases](../gaia-ep-reserve-priors-20261212/inventory.jsonl#L2). [Reserve](../gaia-ep-reserve-20261212/RESULTS.md) already used ZTF positions and Gaia velocities; its epoch product is RVS. [Gaia G photometry](../gaia-ep-reserve-phot-20261212/RESULTS.md) identified three primary crossings. New question: do their Gaia along-scan (AL) positions move as if an offset object faded? Same passages as G, so no independent transit detections.

[Fixed inputs](inventory.jsonl#L5): the original three IDs and measured depths; verified the same three pass the [26-event TESS-only position-in-time check](../gaia-ep-reserve-shape-20261212/inventory.jsonl#L4) using TGLC 24/25/51/52 and TESSCut 78/79, P=3.0079062365 d, epoch 1957.9418841 BTJD, T14=2.5453 h. No period or window tuning. [New exact-ID epoch astrometry](inventory.jsonl#L3), 70,377 bytes after DNS failure. [Field definitions](https://gaia.aip.de/metadata/gaiadr4/epoch_astrometry/).

## Fits

[Earlier two-event method](../tic441636652-astrometry-20261212/RESULTS.md) generalized to three projections with different losses. Of 118 raw crossings, 98 pass ≥5 valid AGIS-accepted AF CCDs (858 samples, 51 visits split at >1 d). Strict cuts also exclude blended/multipeak flags, require CCD flag 0 or 8192 and apply 3-MAD clipping (809 samples). All three events unflagged for blending/multiple peaks. Weighted means per crossing. Hold out three **whole visits**, predict from 94 other crossings using position, proper motion, parallax factor, colour and third/fifth scan harmonics. Reference: 55 µas extra error per crossing plus formal baseline uncertainty and baseline visit-cluster covariance.

| Gaia transit | G BTJD | Loss ppt | AL scan PA | AF ordinary/strict | AL residual ± error µas | Joint offset projected on scan, mas |
|---|---:|---:|---:|---:|---:|---:|
| 69822381072770604 | 857.048890 | 15.88 | 111.61° | 9/6 | +27 ±79 | −13.51 to +9.45 |
| 94773727031242924 | 1308.280628 | 5.65 | 86.83° | 9/7 | +25 ±80 | −12.37 to +10.08 |
| 104083973299786485 | 1476.646205 | 13.57 | −151.53° | 9/9 | +22 ±80 | −15.42 to +12.61 |

Model AL displacement = −d/(1−d) times the projection of the eclipsed object's fixed offset onto (sin PA, cos PA). Full-covariance fit, one residual degree of freedom. The projected ranges above use **all three scans**. Ellipse semiaxes 11.16 and 14.51 mas, major PA 4.55° east of north. Strict AL residuals −2, −14, +24 µas give (+0.92,+1.56) mas, outer 16.35 mas.

Match off-event crossings within 15° of each axis modulo 180° and a factor 1.5 in uncertainty, one closest per visit, one assignment per distinct visit triple. Exclude all corresponding visits and all real events when refitting. Of 350 overlapping control triples, 203 (strict 334) had at least as large a covariance-normalized offset; descriptive only. Ellipse scale is larger of control 95th percentile and √5.99146; here the latter always wins. Not a calibrated confidence region.

Dropping the shallow edge event gives 16.83 mas. Across 25/55/100 µas floors, both CCD cuts and with/without harmonics the outer radius spans 11.73–23.93 mas. Perturbing each depth independently by ±1.80 ppt (outside G scatter, eight corners) gives 14.90–19.33 mas at reference, up to 27.53 mas across variants. These are shared-data sensitivities. The linear model assumes common window response and fixed geometry. For a contaminant with baseline flux fraction f, pair separation is the fitted offset divided by 1−f. Separate windows, nonlinear centroid fitting, orbital motion or unresolved light can invalidate the conversion.

Retrieval (`query_357_astrometry.py`) · Analysis (`check_357_astrometry.py`) · [Fits, matched triples, projected limits every 15° and sensitivity](inventory.jsonl#L7). All variants recover an injected (+24,−32) mas displacement of the eclipsed source exactly in the linear model; this checks algebra, not Gaia's response.
