# TIC 441636652 — Gaia orbital motion outside eclipse

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No persuasive acceleration or outer orbit.** Gaia cannot weigh the proposed 3.97-day companions here. It would, however, have been sensitive to many multi-year **bound** triples if the two outer components have substantially different mass and light fractions. A nearly balanced centre of light or a long orbit can hide a bright companion.

## What changed

Checked the project COVERAGE, RUNS, targets, reports and inventories and newer live runs by TIC, Gaia IDs, aliases and eclipse IDs. Reverified TIC 441636652 = Gaia DR4 **1137605346288223104** = 2MASS J08162455+7712290 against the [stellar audit](../tic441636652-star-20261212/RESULTS.md). No network, new observations, or outreach.

Reuse the [archived Gaia astrometry](../tic441636652-astrometry-20261212/RESULTS.md) and CCD selection; no eclipse residuals used. The earlier analysis asked about motion **during** the two fades. Here the question is whether the catalogue star shows an orbit **outside** eclipse, either at the [fixed short-period examples](../tic441636652-motion-20261212/inventory.jsonl#L3) and [physical alternatives](../tic441636652-physical-20261212/inventory.jsonl#L3), or on a longer timescale. Not a test of the unrelated-distance [blend example](../tic441636652-triple-20261212/RESULTS.md). Do not combine with in-eclipse offsets or sky alignment probabilities.

From 106 unique crossings, 94 met the earlier AF selection. **All fits remove both entire visits containing 45192728021705681 and 51341184733294677** (four crossings excluded). The main analysis also masks the union of all 18 examples' predicted primary and secondary windows. Leaves 77 crossings (675 CCD samples) across 47 visits spanning 5.11 years. A sensitivity check uses the 90 crossings outside the two visits. No CCD counted as its own epoch.

## Is there long-term curvature?

Fit along-scan positions for tangent position, proper motion, parallax, colour factor and third/fifth scan-angle harmonics. Add 55 µas in quadrature to per-crossing errors. Also check 25 and 100 µas, with/without harmonics, and the previous stricter CCD selection. The same pixels enter all variants. Nominal baseline RMS 65 µas. Adding projected ½at² gives east/north **−14 ± 16, −13 ± 19 µas/yr²** (formal), Δχ² = 0.92. Of 5,000 visit-block sign replays of leverage-adjusted baseline residuals, 41.6% match or exceed that gain. Prediction RMS worsens **76 → 110 µas** when leaving out five successive groups of complete visits, worsening in each fold. All 14 variants worsen pooled prediction.

As a scale only, vector length plus 2.45 times the larger major-axis error (formal or sign replays) is 72 µas/yr² nominal, 40–96 over variants. Not a calibrated limit or an instantaneous acceleration for an orbit turning appreciably over five years.

At 16 fixed circular periods from 0.25 to 300 yr, add four sky sine/cosine coefficients and refit the baseline. Largest improvement Δχ² = 3.78 at 3 yr; 64.7% of visit-sign null simulations have at least as large a maximum. No evidence that this is a real period.

## Sensitivity to a bound outer pair

Illustration only: a 1.142 solar-mass component and a pair of the **same total mass**, parallax 0.75483 mas. For G light fraction f in the pair, photocentre semimajor axis = relative axis in AU × parallax × |0.5−f|. This deliberately isolates the effect of light cancellation; it does not assert that these masses and fluxes fit this system. An equal G split gives zero outer photocentre motion.

| Outer period | Relative axis | Recovery at 20% light | At 45% light |
|---|---:|---:|---:|
| 1 yr | 1.32 AU | 98% | 9% |
| 3 yr | 2.74 AU | 100% | 93% |
| 5 yr | 3.85 AU | 100% | 96% |
| 12 yr | 6.90 AU | 100% | 40% |
| 20 yr | 9.70 AU | 97% | 2% |
| 50 yr | 17.87 AU | 40% | <1% |

5,000 isotropic circular orbits with random phases per period, actual scan geometry, refitted nuisance terms and visit-sign noise. Require the injected-period statistic to exceed the larger 95th percentile of the 16-period **maximum** under visit-sign and independent Gaussian nulls (nominal threshold 14.22). Percentages are simulated sensitivity, not exclusion confidence, population probabilities or completeness between the trial periods. At 20% light recovery exceeds 92% across variants at sampled 2–20 yr, but spans 7–76% at 50 yr. Sensitivity can change with eccentricity, projection, annual parallax degeneracy, the error model or a different light response.

## Short-period examples

Use the fitted conjunction convention, eccentricity, argument, inclination and period. Solve Kepler's equation, project both inclination senses, fit two coefficients for unknown node and amplitude. No timing optimization. A dark 80-Jupiter-mass companion to the DR4 host predicts **2.48 µas**, versus nominal formal axis errors 24–26 µas for the circular example and 28–30 µas at e = 0.75. Even the 113.17-Jupiter-mass physical example predicts just **3.45 µas**. The largest predicted signal among all examples and orientations is 0.142 times nominal noise (below 0.18 over variants). These data provide no practical short-period mass discrimination.

Code (`check_orbit441636652.py`) · [Frozen inputs, aliases and hashes](inventory.jsonl#L4) · [Used and rejected IDs, fits, controls and simulations](inventory.jsonl#L5). Offline replay reproduces the saved output and checks accelerated, 3-yr and 120-yr signal projections against direct weighted refits.

## Follow-up: two specific eccentric inner binaries

**The Gaia orbit test does not break the close-blend degeneracy.** It does restrict plausible outer orbits of these examples. An orbit can be wide in AU, still close on the sky, and produce very little measurable curvature over this baseline.

New question after the [bound-triple checks](../tic441636652-bound-20261212/RESULTS.md): does their actual mass–light contrast change the illustrative result above? Rechecked the ledger, aliases, newer runs and [model inputs](../tic441636652-bound-20261212/inventory.jsonl#L4). Use the two radius-adjusted examples, not fitted population weights. They require strong stellar-model assumptions; the 270° example reaches the radius and extinction bounds and the 225° example is near the eccentricity ceiling. No new data. The two implied primary and secondary timing masks remove no further rows from the same **77 off-eclipse crossings**. No use of in-dip displacements, unrelated-distance blends or sky-density information.

| Model (inner e, ω) | Constant / host / occulter (solar masses) | Distance | Pair mass share | Pair G share | Difference |
|---|---|---:|---:|---:|---:|
| radius_triple_270 (0.423, 270°) | 1.098 / 0.860 / 0.161 | 1,330 pc | 48.20% | 20.30% | 27.90% |
| radius_triple_225 (0.550, 225°) | 1.043 / 0.950 / 0.141 | 1,340 pc | 51.13% | 36.47% | 14.65% |

Multiply the outer relative axis by the model parallax and the last column to obtain the astrometric axis. The flux-diluted inner wobble itself is only 1.18 / 1.77 µas, omitted from the outer injections. Inner eccentricity is **not** an outer eccentricity constraint. Repeat the same 5,000 circular outer draws per trial period, projecting the entire path onto both the orbit and constant-acceleration fits after removing the baseline. Nominal visit-sign recovery, in 270° / 225° order:

| Outer period | Orbit scan | Separate acceleration test |
|---|---:|---:|
| 5 yr | 100% / 100% | 99.6% / 98.6% |
| 12 yr | 100% / 97.0% | 99.3% / 97.4% |
| 20 yr | 96.3% / 78.7% | 97.7% / 91.1% |
| 50 yr | 29.6% / 0.6% | 67.3% / 17.0% |
| 80 yr | 0.8% / 0% | 18.4% / 2.3% |

Acceleration uses the larger of 5.99146 and its own 95th percentile under sign replays. The columns share data and noise draws; do not combine the percentages. At sampled periods of 2, 3, 5 and 8 years the orbit test recovered ≥99.4% in both models across all 12 reductions. At 50 years that range is 2.5–68.8% and 0–16.3%, respectively. These are sensitivity checks, not calibrated exclusions.

At **80 yr** the relative axes are 23.85 / 23.90 AU, or at most 17.93 / 17.84 mas projected. The binary barycentre lies at most 14.29 / 11.33 mas from the combined photocentre. Despite orbital photocentre axes of 5.00 / 2.61 mas, maximum acceleration is just 30.9 / 16.1 µas/yr². Most of the observed arc looks like position and linear proper motion. As a direct check on the actual data, subtract each trial path, refit nuisance terms and compare χ² against no orbit. The median cost increase over orientations/phases is only 2.65 / 0.74 at 80 years, versus 305 / 84 at 12 years. This comparison does not imply a measured separation, stable hierarchy, or probability of either configuration.

Offline replay code (`check_orbit441636652_bound.py`) · [Per-period injections and hashes](inventory.jsonl#L3) · [Actual-data cost quantiles](inventory.jsonl#L2). The original sample IDs and all 12 reductions' observed acceleration and orbital gains are checked before reuse.
