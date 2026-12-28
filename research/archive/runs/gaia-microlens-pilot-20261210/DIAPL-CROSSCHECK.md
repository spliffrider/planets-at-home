# GaiaDR4-ULENS-0898: same photons, different reductions

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**The first excess reproduces at two sites in both I-band reductions. The second reproduces directionally in Australia and South Africa, but the Chilean data do not support a stable amplitude across pipelines.** The Chilean second window has 14 matched frames from two nights. This is a pipeline consistency test, not independent observations or proof of a companion.

The [KMTNet event page](https://kmtnet.kasi.re.kr/ulens/event/2016/view.php?event=KMT-2016-BLG-1142) supplies pySIS and DIA light curves. Paired by *exact* published time (precision 0.00001 d), with nonunique times removed, there are 665, 951, 873 matching I-band exposures at KMTA (Australia), KMTC (Chile), KMTS (South Africa). Positive uncertainties and cross-reduction quality cuts leave 545, 898 and 805 respectively. The three observatories provide distinct images; the two reductions at an observatory do not. No assumptions about the meaning of the unlabelled fourth DIA column are used.

| Frozen window (HJD−2450000) | Site | Matched frames in / flanks | pySIS contrast | DIApl contrast | pySIS / DIApl with seeing and sky terms |
|---|---|---:|---:|---:|---:|
| 7501.219 ± 1 d | Australia | 6 / 14 | +9.50% | +6.08% | +8.32% / +5.01% |
| | Chile | 7 / 12 | +10.44% | +14.93% | +11.37% / +12.87% |
| | South Africa | no in-window observations | — | — | — |
| 7508.359 ± 2 d | Australia | 5 / 21 | +11.46% | +7.41% | +10.03% / +6.88% |
| | Chile | 14 / 24 | +6.41% | **−2.11%** | +6.54% / **+1.21%** |
| | South Africa | 14 / 41 | +6.48% | +3.06% | +6.54% / +3.36% |

These are relative-to-model local contrasts, not magnifications or planetary mass ratios. They differ slightly from the original screen, which did not restrict itself to matched frames and used different weighting. The Chilean second-window flip is not evidence of a true dimming: the DIApl result is weak, depends on sky treatment, and near-peak measurements share nights. Using medians of observing blocks in place of means gives the same qualitative outcome (Chile second: +5.94% / −1.10% without nuisance parameters; +5.88% / +2.22% with seeing and sky). Broad wings in particular show substantial reduction-dependent scatter.

**Method.** Retain exact paired rows with valid magnitude, magnitude error, width and DIApl flux uncertainty. Set the arbitrary DIA difference-flux zero point and units with a robust affine calibration on paired measurements more than ten days from peak (neither shoulder enters). Freeze the previous smooth geometry from a fit excluding the tested window; refit separate linear source and baseline scales by robust regression outside 1.05 window half-widths. An alternative also includes width and log sky and their interactions with magnification, fitted outside the window. Residuals from both reductions are expressed in the same units relative to the predicted pySIS flux. Compare the mean of occupied 0.06-d bins inside the window with the corresponding flanks 1.1–3.1 half-widths away. Results above use the flexible five-parameter geometry; the static three-parameter geometry gives the same qualitative outcome. The prior smooth geometry is neither an independent orbital model nor a blind discovery test. The windows were originally selected with pySIS. No formal independent-sample significance is claimed, and a binary source remains a physical alternative.

Code (`crosscheck_ulens0898_diapl.py`) · [numeric results, data checksums, matched counts, median alternative](inventory.jsonl#L3)
