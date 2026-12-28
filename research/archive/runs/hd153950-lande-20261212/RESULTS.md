# HD 153950 — do magnetically sensitive iron lines move differently?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No repeatable magnetic dependence. Recent HARPS alone gives a troubling opposite-signed difference. Keep the 3.8-day signal unconfirmed.** Gaia DR4 5965406010180880640 = HD 153950 = HIP 83547 = Rapeto = TIC 124165580. No new stellar observations, outreach, or publication.

## What is new and what is shared

Checked the project coverage, runs, targets/HARPS and inventories plus newer live files. The [survey](../gaia-harps-additional-20261211/RESULTS.md), [joint velocities](../hd153950-joint-20261212/RESULTS.md), [line groups and indices](../hd153950-lines-20261212/RESULTS.md), [season and line fingerprint](../hd153950-winter-20261212/RESULTS.md), [wing](../hd153950-patterns-20261212/RESULTS.md), [autocorrelation](../hd153950-acf-20261212/RESULTS.md) and [Fourier](../hd153950-fourier-20261212/RESULTS.md) tests share these data. Here an external atomic property, **not learned from the observed velocities**, identifies which lines should be more affected by Zeeman splitting. Does a common velocity-phase shift change with this property at similar wavelength, line strength and excitation? This tests a specific mechanism, not every effect of stellar activity.

Reused the same 110 ESO products in the [original](../hd153950-lines-20261212/inventory.jsonl#L160) and [completed](../hd153950-lines-20261212/inventory.jsonl#L130) indices; checked distinct product IDs, SHA-256, object and exposure BJDs. The 63 old HARPS exposures share 62 nights; 26 ESPRESSO and 21 newer HARPS exposures give 109 nights overall. No NIRPS. Fixed [training phase](../hd153950-joint-20261212/inventory.jsonl#L182), P = 3.800985 d, no search or new holdout.

## Atomic identification

Reference query (`query_153950_lande.py`) to the [NIST Atomic Spectra Database](https://physics.nist.gov/asd): two small tables only, [Fe I levels](inventory.jsonl#L3) and [air lines](inventory.jsonl#L6). Initial network failures resolved; receipts [levels](inventory.jsonl#L2), [transitions](inventory.jsonl#L5). Joined levels by energy and J, used [experimental magnetic g values](https://physics.nist.gov/PhysRefData/ASD/Html/levelshelp.html) (zero displacement for J=0), excluding missing or flagged g and blend/asterisk-labelled transitions. These are **not** statistical weights or oscillator strengths. Of 2,108 transitions, 1,318 had eligible labels. For each transition calculated [effective Landé factor](https://link.springer.com/article/10.12942/lrsp-2012-1) and the component-weighted squared splitting in intensity. Checked both against explicit electric-dipole subcomponents.

Required the same clean absorption minimum in all three series within 1 km/s of the Ritz air wavelength (observed fallback), using the earlier fixed +33.15 km/s velocity. Reject another listed Fe I transition within 3 km/s. 236 matches; shifting the list by ±30, ±50, ±70 km/s leaves 10–22 matches. Strict 0.65 km/s tolerance and 6 km/s isolation leave 196. Not a complete blend screen: other species, missing lines, and uncertain identification remain.

## Paired signed amplitudes (m/s)

Analysis (`check_153950_lande.py`) · [line IDs, weights, dates, coefficients, block errors and injections](inventory.jsonl#L9). Divide prior individual shifts by their measured response and use fixed geometric-mean information weights across series. Split by |g_eff| <1 versus ≥1.5, 66 lines each. Tilt the two weight distributions to match means of wavelength (4,989 Å), depth (0.464), lower excitation (2.90 eV), asymmetry and wing brightness. Weighted mean |g_eff| 0.71 vs 1.82. Low does not mean insensitive. Combine repeats by SNR². Fit setup offsets, giant scale, Earth velocity and quadrature separately per series, prior nightly error proxy, one shared signed coefficient. Errors delete 12-day-gap time blocks jointly, conditional on masks, phases and templates.

| Sample | Fe I mean | Low | High | High − low | Continuous contrast |
|---|---:|---:|---:|---:|---:|
| Old HARPS | 2.25 ± 1.02 | 1.21 | 1.69 | +0.48 ± 3.71 | +1.82 ± 1.96 |
| ESPRESSO | 3.31 ± 0.66 | 2.53 | 2.80 | +0.27 ± 0.25 | −0.33 ± 0.81 |
| New HARPS | 4.36 ± 3.71 | 9.74 | −0.44 | −10.18 ± 2.41 | −4.31 ± 2.37 |
| Combined | 3.05 ± 0.85 | 3.55 | 1.53 | −2.03 ± 2.04 | −0.22 ± 1.19 |
| Combined strict | 2.49 ± 1.02 | 1.45 | 1.11 | −0.34 ± 2.31 | −0.01 ± 1.30 |

The continuous contrast is a slope against wavelength squared times the isotropic second moment of Zeeman displacement, normalized to mean 1. Partial out the five balancing properties and squares of wavelength, depth and excitation. If each line shifted in proportion to this proxy, the slope would equal the Fe I mean. Replacing the multiplet sensitivity by g_eff² gives −0.68 ± 1.06 pooled. These related summaries are not independent.

## What would these measurements see?

Reproduced the per-line velocity estimator on the actual windows. Added a 3 m/s uniform sine by cubic interpolation: recovered 3.004, with high-minus-low and continuous leakage +0.003 and +0.007 m/s. Also added illustrative odd perturbations from oppositely located patches at ±3 km/s, differencing split and unsplit Gaussians of σ = 2.5 km/s scaled by observed depth. Each subcomponent has its own shift and weight, isotropically averaged, no temperature change. Normalize each pattern per instrument to mimic +3 m/s on average. This isolates a line-dependent effect motivated by [Reiners et al.](https://arxiv.org/abs/1301.2951), **not** polarized radiative transfer, an inferred field or a realistic surface simulation.

- At 0.5 kG recover +3.67 high-minus-low and +2.97 continuous; at 3 kG +2.95 and +1.80. Single pure imitations would require positive contrasts in these examples. Scale each prediction by the measured Fe I mean, refitting in every deletion. The measured minus required continuous contrast is −3.24 ± 1.35 and −2.05 ± 1.22 respectively, versus −0.23 ± 1.19 for translation. For the weaker pattern, uncertainty rises to 2.16 with 30-day gaps, and strict IDs give −2.48 ± 1.93 at 12 days. ESPRESSO alone shows the clearest tension with the weak-field example (−3.57 ± 1.20), but only seven blocks. Stronger splitting, a mixture of temperature and field changes, suppressed convection or common stellar shifts need not give this response.

## Post-hoc checks on recent HARPS

Stress code (`check_153950_lande_stress.py`) · [results](inventory.jsonl#L10) · calendar overlap (`check_153950_lande_overlap.py`) · [overlap results](inventory.jsonl#L8). Both setups separately give about −10.5 m/s high-minus-low (one has only one residual degree of freedom). Allowing setup × season offsets gives −9.44. Rebalancing after omitting each 150 Å band gives −12.25 to −7.97. But deleting individual lines gives a 4.53 m/s jackknife error, and changing the time grouping from 13 blocks at 12 days to five at 30 days raises the error to 8.73 m/s. Flipping nuisance-projected block contributions gives 34/8,192 and 2/32 at least this extreme in absolute value, **not** adjusted for post-selection or multiple comparisons.

Within the overlapping BJD 2460419.69–2460832.54 span, 16 HARPS nights give −8.99 ± 2.85 versus 20 ESPRESSO nights +0.28 ± 1.30, deleting single nights. Not simultaneous visits. Even on all ESPRESSO data the apparently tiny 0.25 block error becomes 0.90 by night or 1.24 by line. Do not interpret the HARPS anomaly as a stable stellar signature, or assume these subsets all agree. A new season sampled over several local hours with these masks fixed would test recurrence. This is a retrospective falsification check, not another detection.
