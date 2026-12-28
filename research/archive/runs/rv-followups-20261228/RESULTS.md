# New tests of short orbital periods in HARPS and California Legacy velocities

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

28 December 2026. **No new planet cleared the checks.** Keep HD 180617 at 60.243 days and HD 72673 at 63.986 days as weak leads. Each ranked second in HARPS. The three forecasts passing the main screen all match planets already reported. The stars were identified with Gaia DR4. The evidence tested here comes from ground-based velocities.

## What repeated

The table gives the HARPS semi-amplitude K, the unweighted California Legacy Survey (CLS) residual RMS before and after the prediction, and a separate fitted scale for the CLS data. A scale of one means agreement with the forecast amplitude at the fixed phase. All velocities are in m/s. Uncertainties are conditional on the fitted HARPS period and phase.

| Target and Gaia DR4 ID | Period in days | HARPS / CLS nightly bins | K | CLS RMS | Relative scale |
|---|---:|---:|---:|---:|---:|
| HD 180617 · 4293318823182081408 | 60.24310 | 138 / 153 | 1.395 | 3.628 → 3.555 | 0.78 ± 0.27 |
| HD 72673 · 5640565607657897728 | 63.98595 | 179 / 80 | 0.933 | 2.894 → 2.798 | 1.50 ± 0.72 |
| HD 4915 · 2525514785221197696 | 20.31176 | 95 / 81 | 3.758 | 6.776 → 6.996 | 0.73 ± 0.23 |

**HD 180617.** The 60-day term still improves the weighted fit after allowing for the known 105.911-day planet, a harmonic of its orbit, alternative periods from 105.781 to 106 days, HARPS line diagnostics, or CLS calcium activity. Giving each observing season its own offset retains a CLS χ² gain of 6.79. Dropping any one CLS season retains a gain of at least 3.01 under the original model. [Kaminski et al.](https://www.aanda.org/articles/aa/pdf/2018/10/aa33354-18.pdf) measured rotation near 46.04 days and discussed a weak HIRES peak near 57 days. A sampling alias at 45.30 days, two cycles per year away from our period, also improves CLS. Its shared fit gains 18.44 versus 26.86 at 60.24 days. Including 46.04 days as a nuisance sinusoid retains the 60-day CLS gain at 7.70. Stellar activity can evolve.

The [Lick–Carnegie survey](https://iopscience.iop.org/article/10.3847/1538-3881/abc2d0/pdf#page=15) reported photometric rotation of 50.60 ± 0.41 days, with seasonal estimates reaching roughly 60 days. In a separate [rotation check](inventory.jsonl#L15), fitting a 50.60-day sinusoid retains a CLS gain of 7.65. Fitting a 60-day sinusoid changes the gain to −1.70. This last result shows a frequency degeneracy. The two periods drift by only 0.43 cycle over the CLS baseline, so a signal from either cause could be absorbed.

All clear improvement comes from years covered by both surveys. At the 29 CLS bins outside the HARPS time span, the gain is −0.68 and the amplitude scale is −0.05 ± 1.27. Those few observations barely constrain the signal. There is also no gain in the first chronological half of CLS. A separate data set spanning different years would be informative.

**HD 72673.** The prediction improves both CLS halves and still improves after removing any single observing season. The 58 bins with calcium measurements improve from 2.581 to 2.478 m/s with that activity term included. Fitting the 24.1-day predicted rotation from [Laliotis et al., section 7.1.5](https://researchers-admin.westernsydney.edu.au/ws/portalfiles/portal/330509059/Doppler_constraints_on_planetary_companions_to_nearby_Sun-like_stars_an_archival_radial_velocity_survey_of_southern_targets_for_proposed_NASA_direct_imaging_missions.pdf#page=32) retains a CLS gain of 4.00. The joint fit gains 13.21, barely ahead of a 0.982-day sidereal alias at 11.64 and the other HARPS peak at 103.80 days at 11.56. Only 24 CLS bins precede HARPS and the gain there is 0.38. The orbit is ambiguous.

**HD 4915.** Downgrade. The HARPS velocities correlate with line width at +0.77 and contrast at −0.84 after removing the baseline. The HARPS gain changes from +90.79 to −22.78 once fitting the line diagnostics and barycentric velocity. Removing one CLS season can turn the weighted gain negative, and the unweighted RMS increases even with all seasons. [Flores et al.](https://arxiv.org/abs/2410.06142) give a rotation period of 23.4 ± 0.2 days. A single sinusoid at that period does not explain the whole signal. The line diagnostics still make activity a serious concern.

[Season, activity and individual alias checks](inventory.jsonl#L7) · [Shared, conditional and time-range tests](inventory.jsonl#L2)

## Scope and controls

Checked the project coverage guide, diary, run and target lists, input inventories, and prior [HARPS blind](../harps-new-clocks-20261210/RESULTS.md), [wider](../gaia-harps-wider-20261211/RESULTS.md), [known-host](../gaia-harps-additional-20261211/RESULTS.md) and [CLS](../cls-blind-gaia-20261210/RESULTS.md) analyses. Earlier runs tested time splits and selected instrument transfers. Here the full eligible HARPS series predicts the three highest short-period sinusoids on the common CLS sample. The observations were already in the project. Some earlier analyses used these same velocities. No new observations or downloads.

- Match both Gaia DR3 and DR4 IDs. Use one HARPS series per star, taking the known-host file when pools overlap. The [116 identities and frozen forecasts](inventory.jsonl#L8) include both IDs, catalogue flags, source file hashes checked against the project inventories and reasons to distinguish controls. These archived catalogue flags cannot establish novelty.
- 97 stars had sufficient HARPS coverage and model rank. Require ≥24 nightly setup bins, ≥300 days and enough observations relative to parameters. Search 1.53–120 days, fitting mask and fibre-era offsets, curvature and known orbit terms together. The latter use fixed catalogue periods and free coefficients, with an eccentric basis where supported. Hide known signals on designated controls. Use the existing nightly quality cuts and add 2.5 m/s in quadrature to HARPS errors.
- [Main test](inventory.jsonl#L18) covers 84 stars, 6,474 HARPS and 8,275 CLS nightly setup bins from pools containing 11,056 and 12,572 exposures. Require ≥20 CLS bins and K ≤500 m/s. Score each fixed wave against identical CLS offset, trend and known orbit terms under both hypotheses, with the original 3–7 m/s setup floors. Screen for positive gain after deleting any single bin under both linear and quadratic trends, positive gain with calcium where available, and fitted scale at least 3.5 times its formal error under the quadratic model. Inflate that error when residual scatter exceeds the assumed noise.
- Only HD 83443 b at 2.98563 days, [HD 157172 b](../gaia-harps-wider-20261211/RESULTS.md) at 105.076 days and HD 285968 at 8.77553 days pass. The last matches the CLS period 8.77520 days closely. Subtracting a catalogue orbit at 8.78360 days left a residual of the known planet. HD 36003 at 24.11 days loses its gain after including calcium. HD 14412 at 18.94 days has strong seasonal sign coherence but the predicted amplitude is much too large.
- [Multiplicity check](inventory.jsonl#L5) flips the sign of CLS null residuals by observing season, preserving the common sign within each star and season across its three periods. Compare the sum of residual × predicted-wave contributions divided by their seasonal root sum of squares. In 50,000 draws, the maximum across 252 forecasts equalled or exceeded HD 180617 in 43,203 and HD 72673 in 44,250. Individually the counts were 403 and 616. This tests coherence and assumes symmetric, independent seasonal errors. It includes known systems and does not model every earlier search. These counts are diagnostic, with no numerical probability assigned to either being a planet.

## Outlier replay

Thirteen stars failed the amplitude limit with extreme HARPS velocities. A [supplementary replay](inventory.jsonl#L12) excluded 65 raw entries missing a usable velocity or more than 1 km/s from the target median across 19 stars. The [57 scores](inventory.jsonl#L13) include those 13 additional stars and six repeats, five unchanged. None passes. The two retained weak leads are unaffected. HD 82943 shows 111.02 days close to half the known 220.078-day orbit. Adding free harmonic terms for both known planets and the longer CLS period cuts the test gain from 23.98 to 6.59 in the [harmonic check](inventory.jsonl#L9). A more complete dynamical model is needed there.

## Analysis record

The offline workflow recreates missing outputs and compares existing ones. Its configuration limits OpenBLAS and Accelerate to one thread each.

Module records in execution order

[predict](inventory.jsonl#L11) → [score](inventory.jsonl#L17) → [diagnose](inventory.jsonl#L6) → [aliases](inventory.jsonl#L3) → [calibrate](inventory.jsonl#L4) → [quality](inventory.jsonl#L14) → [harmonics](inventory.jsonl#L10) → [rotation](inventory.jsonl#L16)
