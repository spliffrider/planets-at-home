# High EP 3 · the remaining 196 stars from the December ranking

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

28 December 2026 · [Combined follow-up](../ep-later-20261228/RESULTS.md)

The [first search](../gaia-ep-subthreshold-20261212/RESULTS.md) and [reserve](../gaia-ep-reserve-20261212/RESULTS.md) covered the first 550 of 746 ranked stars. We kept the original order and took the [remaining 196](inventory.jsonl#L564). No hits in the prior target audit. We recovered all source batches, including initially unavailable DR3 links. Of 196, 194 had a probable match, 190 passed quality and uniqueness checks, 158 had sufficient predicted TESS pointings and 155 survived the three Gaia vetoes. [Selection](inventory.jsonl#L716) · [Prior lists](inventory.jsonl#L519). Four additional stars matched local catalogues.

## Three new groups with one unchanged test

The parent classifier cut (`query_ep_subthreshold.py`) requires a high exoplanet score on both classifiers without an EP win. The weaker score sets the rank, with the product and source ID as tie-breakers. We required a unique probable DR3 link within 1.5″, G ≤15.6, RUWE ≤1.55 and multi-peak fraction ≤4 when measured, no EP best label, no prior ID match and two predicted pointings in sectors 1–55. We excluded all hits in the Gaia candidate, planetary transit and eclipsing binary tables and in the local prior-list check (`check_ep_priorlists.py`). This catalogue screen is incomplete. Scores do not measure planet probability.

[Setup](inventory.jsonl#L521) · [Overload recovery](inventory.jsonl#L520) · [Final selection](inventory.jsonl#L522). The synchronous archive returned 503 errors and the two incomplete first attempts produced no usable selection. We retained the receipts and retrieved missing batches with anonymous asynchronous SELECT queries before continuing. Full inputs are stored alongside each result. Reuse the saved responses. The initial incomplete process can fail if a DR3 map arrives before its source rows. Use the completion and final selection scripts for this case.

The original screen (`check_ep_subthreshold.py`) used only earlier aperture flux to select box periods of 0.70 to min(15, 0.48 × span) days, with depth ≥1.6 parts per thousand and ≥3 positive events. The last delivered sector was withheld. We required ≥3 positive events in both aperture and PSF, nominal depth/error ≥4.5 and ≥3, an aperture depth between 0.45 and 2.5 times training, and no strong opposite-phase dip. These reductions share pixels. Multiple timing variants can pass for a single source. The later [second pass](../ep-second-pass-20261228/RESULTS.md) reuses the same sectors.

## Result

[151 requested stars](inventory.jsonl#L729), 511 TGLC files, 12 missing products. For DR4 3041606847307758592 the two sector 7 camera pointings mapped to the same local filename. The first file was preserved and the second attempt recorded a name collision. We count one file for that sector. Training was usable on 148 stars. [233 predictions](inventory.jsonl#L563), [219 scored on 60 stars](inventory.jsonl#L523), 139 stars usable in both time blocks. Only TIC 462552165 passed. Five timing variants, depths around 6% and large opposite-phase brightening suggest variability. The ground test did not reproduce a transit.

[Offline verifier](inventory.jsonl#L739) · [File hashes, IDs and decision checks](inventory.jsonl#L738). The verifier checks 1,307 new TGLC files and the saved decisions, and verifies that the five groups have 837 distinct DR4 sources and 837 distinct DR3 counterparts. The first two groups contribute 387 of them. The verifier used Python 3.14 with tess-point 0.9.5.post1, Astropy 8.0.3 and SciPy 1.18.1. The files labelled nominations carry the input receipt digest and the held-sector results carry the nominations digest.
