# TIC 441636652 — which profile changes during the Gaia eclipses?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

Gaia DR4 1137605346288223104, 2MASS J08162455+7712290. Checked project coverage, targets, reports and inventory and newer live files by ID, aliases and crossings 45192728021705681 and 51341184733294677. No new downloads: [epoch images](../tic441636652-image-20261212/RESULTS.md), [SM](../tic441636652-sm-20261212/RESULTS.md), [earlier centroid test and frozen events](../tic441636652-astrometry-20261212/RESULTS.md) and [IPD](../tic441636652-ipd-20261212/RESULTS.md). Same photons as in Gaia G and astrometry. No email.

The two in-eclipse visits were held out of the static profile tests. Can a fading offset component be seen in **differential AF line shapes** instead of the catalogue photocentres? Fix the tentative (200 mas, 45°) SM location and two (160 mas, 336° or 324°) AF peaks from the off-event studies. None is a secure companion. Only interpret projections >100 mas. Compare nearby projections from the same field of view, omitting both whole event visits. Check sensitivity by injecting and refitting the samples themselves; calibrate descriptive scatter on other crossings, not treating CCDs as independent epochs. Does not test a close bound triple.


## No significant differential feature

Use [DR4 window geometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), fit the static analysis's single profile in each AF2–9 window, and project an offset profile orthogonally to the primary model's local parameter derivatives. Subtract the median coefficient on the same CCD and telescope at projections within 25 mas and more than a day away. Take the median across CCDs. One crossing per position clears the 100 mas projection cut; both use telescope 1. Compare synthetic profiles before/after eclipse using the actual event windows as baseline, adding a source with flux ratio d/(1−d) and refitting. Report units of **parts per thousand of the primary profile**, not an absolute flux estimate.

| Assumed position | Crossing | Projection mas | Reference crossings | Measured change | Simulated loss at offset | Control RMS |
|---|---|---:|---:|---:|---:|---:|
| 200 mas / 45° | 45192728021705681 | +196.9 | 8 | −2.79 | −16.21 | 13.65 |
| 160 mas / 336° | 51341184733294677 | +140.1 | 11 | +3.33 | −16.77 | 13.43 |
| 160 mas / 324° | 51341184733294677 | +153.1 | 9 | −2.39 | −16.79 | 13.71 |

An equivalent loss from the centre yields differential response <0.01 ppt. At 40 mas matching tolerance the observed changes are −2.34, +2.75 and −2.87 ppt. The simple on-axis response is closer, but replays of other crossings have 9/30, 4/24, 10/28 absolute deviations at least as large as the mismatch for the offset eclipse. Replays span other projections, use overlapping comparison sets and differ in row and sampling phase; not p-values. The baseline coefficients include strong detector signatures: interpret only **differences**. One crossing per location cannot isolate a fading star this way. Do not extrapolate to [18 mas blends](../tic441636652-orbit-20261212/RESULTS.md).

Code (`check_441636652_eclipse_image.py`) · [all measurements and replays](inventory.jsonl#L2). Exact offline replay passed.
