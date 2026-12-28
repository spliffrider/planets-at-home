# TIC 441636652 — Gaia astrometric-field image profiles

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No convincing static companion in these pixels.** The 200 mas, PA 45° Sky Mapper feature does not transfer at its proposed strength. A separate AF peak near 160 mas largely disappears once detector-fixed structure is fitted. This does not resolve the eclipse host or determine its mass.

## Data and new question

Checked the project COVERAGE, RUNS, targets, reports, per-run inventories and newer live files by TIC, Gaia DR2/3/4 **1137605346288223104**, 2MASS J08162455+7712290 and [aliases](../tic441636652-star-20261212/RESULTS.md). The [earlier displacement work](../tic441636652-astrometry-20261212/RESULTS.md) and [angle-dependent formal errors and G](../tic441636652-ipd-20261212/RESULTS.md) did not have these detector samples. New question: outside the two eclipse visits, does a second light profile follow a fixed sky vector across scans and telescopes? In particular, can the [Sky Mapper suggestion](../tic441636652-sm-20261212/RESULTS.md) explain the faint component required by a [blend](../tic441636652-triple-20261212/RESULTS.md)?

One [exact-ID ESA request](inventory.jsonl#L11) for the [DR4 EPOCH_IMAGE product](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), [139,176-byte archive](inventory.jsonl#L10). [All 106 crossing IDs and hashes](inventory.jsonl#L9) match the cached astrometric crossings by ID. Sky Mapper (SM) and astrometric field (AF) pixels differ but share visits, geometry and target. The astrometry, G, AF and different reductions are not independent confirmations. No re-download or outreach.

Use the 18-sample one-dimensional AF2–9 profiles near 58.926 mas per sample, existing quality cuts and Gaussian-plus-wing profile (`check_hats755_013_image_profiles.py`), and the [prior pipeline and control](../tic144820018-af-sky-20261210/RESULTS.md). Remove both whole [event visits](../tic441636652-astrometry-20261212/inventory.jsonl#L7), including 45192728021705681, 45196820277007830, 51341184733294677 and 51345277033160792. Retained **717 of 749 usable profiles, 92 crossings, 53 visits** separated by >1 d. Each visit gets equal total weight.

## What survives transfer?

[Sky grid, holds and injections](inventory.jsonl#L7). Project each shifted template and fit residual off the seven primary parameters. Model the two telescopes separately using profile shape, pixel phase, row, CCD and time; repeat with extra nonlinear terms. Cross-fit nuisance corrections between alternating visits, then scan 40–450 mas over 30 directions each plus five PA 45° comparisons. The time splits refit all calibrations on their training side; the telescope comparisons share cross-fitted nuisance corrections. Compare the maximum to 5,000 whole-visit sign replays. These conditional diagnostics assume symmetric residuals and do not account for coherent instrument errors.

- **Fixed SM vector:** at 200 mas, PA 45°, AF ratios are **0.124% and 0.146%** of primary height (conditional two-sided 95% upper ends 0.311% and 0.356%). Forcing 1.59% worsens every held-out time and telescope score. Adding a 1.59% shifted copy before refitting each primary, the response is 99% of input; both reductions recover the location in all 1,300 replays. This tests matching optical response, not an arbitrary source colour.
- **Blind AF maxima:** 160 mas at PA 336° and 324°, ratios 0.483% and 0.513%, sign tails 0.64% and 0.56%. Chronological halves prefer 0° and 48°, not the full-fit vectors. All eight time splits prefer detector offsets **+135 and −135 mas** for the two telescopes, near the prior control offsets (`check_hats755_013_detector_confounds.py`). [Fitting these two offsets jointly](inventory.jsonl#L6) lowers the original sky ratios to 0.081% and 0.165%. The strongest remaining positions (360 mas / 300° and 360 mas / 252°) have grid tails 29.5% and 11.4%; adding sky terms worsens six of eight held-out scores. The offset choice is post hoc, not a significance correction.
- **Widths:** [fitted profiles](inventory.jsonl#L8) and [angle diagnostics](inventory.jsonl#L5). Regress squared core width or the symmetric model's second moment within ±3 samples on twice the scan angle, allowing for time, across-scan rate and its square, telescope, row, CCD and subpixel phase. With simpler or telescope-specific nuisance models the combined sign tails are 0.53–0.79. Neither statistic improves both chronological and alternating-visit predictions. No reliable width modulation.

## Sensitivity, not a universal exclusion

Add a same-response copy to the measured charge before refitting each primary (716–717 successful refits; failed changes set to zero). Apply the original linear projection and detector calibration basis to the change, then add that response to visit-sign noise and search the original grid. At **1.7% of primary height**, all 1,300 replays exceed the 95% threshold at each of four tested 160 mas orientations; a 90 mas / 45° trial reaches 99.8%. Even a 26% copy at 40 mas / 45° scores in every replay, but returns only ~47% of its injected amplitude. These are conditional sensitivity checks, not recalibrated two-star fits. The templates assume fixed relative position, do not conserve total light when adding a copy, and do not reproduce arbitrary profiles, motion or colour. No blanket limit on tighter or moving pairs. The known [7.35″ neighbour](../tic441636652-blend-20261212/inventory.jsonl#L3) lies outside the nominal AF windows.

Reproduction: audit (`query_image441.py`) without arguments for cached data; AF grid (`check_image441_af.py`) without arguments, then with `detector` for the joint fit (`check_image441_confound.py`); width test (`check_image441_width.py`). Existing outputs are preserved.

## Can the bound examples hide below one AF sample?

Follow-up using the **same AF data**. The [bound orbit examples](../tic441636652-orbit-20261212/inventory.jsonl#L3) put 20.30% or 36.47% of G light into an eclipsing pair. A circular 80-year example reaches at most about 18 mas projected; 35 mas is a separate wider sensitivity test. Match the [SM trials](../tic441636652-sm-20261212/inventory.jsonl#L2). Here **replace**, not add to, the fitted primary by two identical-profile copies respecting total model light and photocentre: along-scan offsets −fΔ and (1−f)Δ at weights 1−f and f, where Δ is projected separation. Keep measured residuals and refit the single source. 716/717 usable changes per trial, one failed refit assigned zero change.

Detection fractions across PA 45° and 135° and the two nuisance models, using each test's visit-sign 95th percentile:

| Separation / pair G share | Squared core width | ±3-sample moment | Residual sky grid |
|---|---:|---:|---:|
| 18 mas / 20.30% | 18–32% | 9–17% | 5.7–6.5% |
| 18 mas / 36.47% | 40–58% | 15–30% | 5.2–5.5% |
| 35 mas / 20.30% | 99.9–100% | 79–98% | 99.7–100% |
| 35 mas / 36.47% | 100% | 99–100% | 68–87% |

[Widths](inventory.jsonl#L4): 9,999 replays of the two-axis broadening test. [Residuals](inventory.jsonl#L3): 5,000 replays after fitting the two detector offsets; grid starts at 40 mas, so this measures leakage into the adopted search, **not** localization. Hold original nuisance bases and weights fixed for the response. A more equally illuminated pair can broaden the profile while leaving little asymmetry after a width fit. The tests share data and their detection fractions must not be multiplied. Static, like-colour examples only; no orbital evolution or calibrated Gaia optical model. The absence of broadening weighs against the particular wider cases but **does not rule out the 18 mas examples**.

Run fixed-light refits (`check_image441_close.py`), then both width and grid scripts with `close`. The width run verifies the original sign tails and the archived refit input hash.
