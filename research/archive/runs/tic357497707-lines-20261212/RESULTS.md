# TIC 357497707: can a second moving photosphere be seen?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

No convincing second line system. The near-equal bound example is in tension
with these spectra for ordinary line strength and modest broadening. The
projected examples are not generically ruled out. This is a retrospective
diagnostic, not independent confirmation or a false-positive probability.

## Reuse and new question

Checked the project COVERAGE.md, RUNS.md, targets, reports and inventories
plus the newer live reserve reports for TIC 357497707 = Gaia DR3/DR4
1317934702171679616 = 2MASS J16260231+2933321. No earlier matching project
entry found. No new data acquired. The earlier live
[reserve analysis](../gaia-ep-reserve-20261212/RESULTS.md) tested motion
of the **dominant** star. Here an arbitrary stationary spectrum is fitted
away and a moving component sought in the differences. No assumption of a
specific static template or measurement of individual crossing velocities.

Same 62 Gaia DR4 RVS crossings, BTJD TDB −82.419736 to 1851.252345, as
357497707-motion.json. Rechecked transit IDs, epoch/spectrum pairing and
hashes against it and its cached moments via replay_ep_reserve.inputs.
The 14 valid pipeline velocities, all prior direct RV reductions and this
test share data. [fullmask.json](inventory.jsonl#L3) records all IDs, epochs,
input SHA256s (including 357497707-{epochs,spectra}-redo.download), visit
groups, pixels used and local PHOENIX model paths/hashes. Fixed TGLC
followup.json refit P=3.0079037468711314 d, center 1957.9416494288644 BTJD
throughout; no use of Gaia to optimize timing. The later
[shape](../gaia-ep-reserve-shape-20261212/RESULTS.md) and
[blend](../tic357497707-blend-20261212/inventory.jsonl#L5) fits reuse TESS photometry.

## Search and sensitivity

The analysis sequence was `check_357497707_lines.py --fullmask` followed by `check_357497707_examples.py`. With the crossing median error for weights, remove
per-crossing local level and slope (three Ca windows and other ~1 nm
blocks) and then a common spectrum via masked least squares, projecting
templates identically. 58,856 usable pixels, minimum 611 per crossing.
Earlier complete-block implementation (without --fullmask, lines.json)
lost one crossing to gaps, global tail .153; the exact masked projection
supersedes it. Clean subset independently reprojected (56 crossings; no
contamination/deblending, ≥900 valid pixels). Mask in examples.json.

Search 1,134 circular tracks: solar PHOENIX log g 4.5, 4800/5500/6200 K,
Gaussian σ=11/20/40 km/s, γ=38±40 by 10 km/s, K=±12/20/30/45/65/90/120
km/s multiplying −sin(phase); positive K for eclipsed host. Maximum signed
template dot product divided by projected norm **2.869**, versus global
95th percentile 3.144 from 4,096 random sign flips of residuals in 44
groups separated by >0.8 d. Global tail .115 (.118 clean). Best track
4800 K, σ=11, K=−45, γ=−2 is at the γ boundary and mainly outside Ca
(Ca score 1.08 vs other 3.16). Scores are not Gaussian significances.

Normalize injection amplitudes to earlier stationary line depth 0.89154.
Correct-track recovery above the global cutoff for 5500 K, γ=38, σ=11:

| K (km/s) | 16% strength | 36% strength |
|---:|---:|---:|
| 20 | 3.7% | 40.0% |
| 30 | 6.3% | 67.5% |
| 65 | 14.6% | 98.2% |

This adds the exact linear injected response to flipped stationary residuals;
a 20% K=30 flux-level injection verifies the normalization. Recovery means
the true cell exceeds threshold, not blind parameter identification. It
weakens to 33.2% at 36%, K=30 for σ=20. Not a general completeness limit.

## Conditional physical cases

[examples.json](inventory.jsonl#L2) records the blend input hash, the fixed K,
e and ω from those photometric solutions, and model-specific tests.
Interpolate the moving host's normalized template in temperature; assume
its effective RVS line contribution equals the TESS fraction times the
stationary depth scale or 0.5×/1.5× this. For each fixed track flip grouped
residuals *after subtracting that prediction*, add the prediction back and
report the fraction with a score at or below observed. Small tails indicate
tension. These are pointwise checks of predictions, distinct from the power
to discover a signal anywhere on the grid.

| Case | T / K / fT | Tail at Δγ=0, σ=11 | Largest tail over Δγ, σ=11 / 20 / 40 |
|---|---|---:|---|
| default-projected-0 | 5423 K / 29.60 / .166 | .0032 | .160 / .399 / .520 |
| flex-projected-0 | 5692 K / 26.84 / .243 | .0012 | .062 / .254 / .412 |
| flex-bound-270 | 5190 K / 15.36 / .500 | .00024 | .0012 / .0083 / .068 |

Table assumes nominal line contribution. Δγ relative to +38 km/s spans
±40 by 2 km/s for projected, ±4 by 1 for bound. The latter uses e=.1466,
ω=270°; clean largest tails .0022/.0144/.105. At **half** line contribution
even at Δγ=0 its tails become .024/.061/.191. Thus the effect depends on
width and contrast. The projected systems need not share γ with the bright
source. TESS light is not RVS line strength. No exact rotational kernels,
eclipse-dependent line distortions, faint tertiary lines, varying spectral
throughput or distribution of systemic velocities modeled. Sign flips
assume approximate grouped residual symmetry; the common-spectrum fit
couples residuals, and these checks do not combine as independent evidence.
