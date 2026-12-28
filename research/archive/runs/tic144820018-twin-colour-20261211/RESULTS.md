# TIC 144820018: equal dwarfs under a shared light budget

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**A small occulter predicts the late TESS events better than any of the tested circular identical-star pairs. This does not distinguish an on-target planet from a low-mass star.** No outreach. Fit (`check_144820018_twin_colour.py`) · [inputs and results](inventory.jsonl#L3) · whole-event replay (`check_144820018_twin_replay.py`) · [scores](inventory.jsonl#L2).

## What was different?

The [earlier shape-only fit](../tic144820018-doubled-period-20261210/RESULTS.md) permitted free amplitude per sector, including the test sectors. Its unconstrained equal-radius geometry at 1.65 pixels required one member to contribute 51–100% of the total light, impossible for identical twins. This does not affect that fit's utility as a shape test or invalidate the fainter, fixed-density example.

Use the [Gaia source and TIC identity](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md), DR4 parallax 1.74778 mas (simple distance modulus 8.788), mean G/BP/RP 13.209/13.552/12.683, TIC T≈12.75. Consider circular twins at twice the apparent period, identical mass, radius and absolute magnitudes per the [Pecaut & Mamajek dwarf sequence](https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt) and intrinsic T via [TIC-8 equation 1](https://arxiv.org/abs/1905.10694). Set scaled separation by Kepler's law. Apply illustrative A_G=0, 0.4 or 0.8 mag and fixed relative BP/RP/T attenuations 1.24/0.75/0.72. Require one member below half the total in every band and at least 1% in G (otherwise cannot produce the deeper dip even if completely covered). This leaves 54 same-distance models. Also test 20 freely scaled alternatives at A_G=0.4, F8/G2/K2/K7/M0, 2.5/4/6/10% G per component; can include background or foreground stars. Residual steady light need not match a particular star. These are illustrative passbands, not DR4 synthetic photometry or a fit for extinction or coevality.

For each model allow 55–100% of the nominal fraction of light in the TESS aperture (extra field light). Fit one common dilution, impact, timing offset and period correction to sectors 8, 9, 35, 36. Correct the centre of each event but keep the within-eclipse speed at nominal period. Integrate the [BATMAN](https://arxiv.org/abs/1507.08285) profile over each exposure. The nominal cycle clock already used some of these data; this is a retrospective comparison, not a fully blind discovery. Freeze all parameters for sectors 62/63. Compare with a circular object of radius 0.11 times the catalogue star's radius on the apparent 3.91076-day period at the catalogue density. Also tried 0.10, 0.12 and 0.13; none reversed the nominal-aperture result. No mass determination.

## Predictions

| Aperture radius, pixels | Small-object late weighted residual sum | Smallest twin minus small-object score | Smallest difference after omitting any one event |
|---|---:|---:|---:|
| 1.25 | 595.06 | +6.97 | +4.17 |
| 1.65 | 574.62 | +6.39 | +4.00 |
| 2.10 | 554.50 | +2.34 | +1.28 |

The 12 test events and all three reductions reuse the same pixels. At 1.65 pixels, the 6%-per-star G2 example loses on 9 of 12 events, aggregate +7.13. Of 4,096 sign replays of whole-event residuals around that twin template, 0.66% produce as large an advantage for the small object. **Not a false-positive probability**: templates share fitted data and model assumptions, signs assume independent symmetric event-level noise, and the 0.11 reference was not prospectively chosen. No sector-dependent dilution, eccentricity, unequal twins or stellar variability fit.

## Gaia colour check

Use [the previously filtered Gaia visits](../tic144820018-blend-retry-20261210/RESULTS.md). Recompute *fractional* losses in G, BP and RP relative to matched hardware medians in each band, not the earlier all-visit G baseline or log units. Compare the six differences from each prediction to 649 pairs of off-event observations on the appropriate telescopes after removing their same-row, same-field baselines (omit ±1 day for each comparison). Reuse actual paired noise; rank summed squared differences divided by marginal variance. Fixed illustrative limb darkening, near-simultaneous G/BP/RP, no uncertainty in stellar types or extrapolated timing. Only two actual crossings; controls reuse observations.

At 1.65 pixels a K9 pair at the same distance (A_G 0.4) predicts G losses 9.70 and 15.23 ppt, close to the observed 10.26 and 15.04. But the second event would remove **23.39 ppt in RP and 8.52 in BP**, versus **12.46 and 15.85** measured. All 54 same-distance models have descriptive six-value tails below 0.05. Multiplying the noise by 1.5 leaves 15 of 54 above 0.05, and doubling it leaves 38. The freely scaled G2 example fits the colours and depths reasonably at 1.65 pixels (tail 0.37), although not the largest aperture. Its TESS prediction is still worse.

**Decision:** ordinary circular twin blends are less compelling, not eliminated. Earlier [independent ground shape comparisons](../tic144820018-ground-shapes-20261210/RESULTS.md) slightly favoured some twin geometries. [Moderately eccentric low-mass companions](../tic144820018-tidal-20261211/RESULTS.md) remain important. This is not a confirmation or evidence of first discovery.
