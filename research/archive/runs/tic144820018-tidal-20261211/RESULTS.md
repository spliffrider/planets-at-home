# TIC 144820018: test the eccentric alternatives outside eclipse

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**The largest predicted tidal signals are missing, but an on-target stellar companion survives.** No new planet claimed. No outreach. Inputs are the [primary-shape and velocity fits](../tic144820018-primary-rv-20261210/RESULTS.md), [secondary test](../tic144820018-eccentric-secondary-20261210/RESULTS.md) and their six TESS sectors. Same 3.910760902 d clock, BJD TDB 2458520.704831022.

## Closest passages

Code (`check_144820018_tidal.py`) · [numerics and hashes](inventory.jsonl#L5). Use the 28 previously selected stellar models with better Gaia pipeline velocity score than constant and held-out primary shape within five residual units of circular planet. These are **not independent trials**. Use the [corrected Kumar waveform, equation 1](https://academic.oup.com/mnras/article/534/1/281/7754187) with its scale set to match a [circular ellipsoidal amplitude](https://arxiv.org/abs/2301.07772) of 1.30 × mass ratio × (R/a)³ × sin² i. Add −3.5 RV/c as an approximate first-order beaming term and use fitted aperture light. The scaling is a hypothesis, not a calibrated dynamical model. The instantaneous equilibrium approximation can break down at rapid close passages. Irradiation, oscillations, stellar spots, spin and time-dependent dissipation are not modelled.

Project a local linear baseline out of both data and exposure-integrated template in ±0.43 d windows; omit primary and predicted secondary, weight by sector outer-wing scatter. Fit one multiplier (0 = no signal, 1 = nominal). Descriptive 95% ranges from 4,096 sign replays of whole-orbit residual scores; assumes independent, symmetric orbit noise, not valid as formal planet probabilities.

- Nominal 1.65 pixel, 100 Jupiter masses, e=0.80: closest approach 10.76 h before transit at 2.00 stellar radii centre-to-centre. Unmasked theoretical full orbit tide 2.02% peak-to-peak. Across 33 windows the multiplier is **0.137 [−0.088, 0.363]**; early 0.122, late 0.162. A unit signal added after flux normalization and before local detrending increases the measured scale by 1.001. Five of 71 overlapping displaced clocks produce at least the observed scale. No compelling detection. Raw QLP returns 0.181 [−0.178, 0.533]. These reductions share exposures.
- All 28 direct upper endpoints <0.50. Neither a quadratic baseline, dropping beaming, shifting only the tide by ±1 or ±2 hours nor using raw QLP restores the nominal prediction. Halving tide amplitude still leaves all 28 above the corresponding observed intervals; at one quarter, 18 intervals include the prediction. These are stress tests, not hard physical exclusions.

## Try to defeat that conclusion

Refits (`check_144820018_moderate.py`) · [results](inventory.jsonl#L4) · secondary replay (`check_144820018_moderate_eclipse.py`) · [results](inventory.jsonl#L3). For 80 and 100 Jupiter masses independently choose the lowest velocity residual on the earlier grid under e ceilings 0.40, 0.55 and 0.65 and ≥3.2 h maximum duration. Fit the primary on 8/9/35/36, predict 62/63. This reuses the data; no new blind sample.

Example: 80 Jupiter masses, e=0.55, ω=345°, fitted companion radius 0.124 solar, light fraction 0.80 at its allowed floor. Velocity Δχ² −4.79 vs constant with 5 km/s additional error, held-out eclipse Δχ² +0.116 vs circular planet. Closest separation 4.48 stellar radii. Predicted full tide only 1,014 ppm peak-to-peak; measured scale −0.05 [−2.95, 2.99]. The secondary should remove roughly 44–78 ppm under the two luminosity prescriptions. After subtracting the predicted phase signal, 34 windows give a conditional 95% upper depth of 635 ppm and only ~6% injection recovery at the expected depths (pointwise 5% threshold). Without correction, upper depth 763 ppm. This counterexample does not demonstrate a star is present; its radius, dilution and eccentricity are conditional, not evolutionary or tidal-history fits. Blended binaries remain separate alternatives.

## A practical discriminator

Velocity test (`check_144820018_velocity_contrast.py`) · [results](inventory.jsonl#L2). Maximise the smallest velocity difference across the six moderate examples on a 0.01-phase grid avoiding eclipses, allowing independent ±0.02 in steps of 0.001 around both phases. **0.46 and 0.91** yield nominal 15.6–28.0 km/s differences and ≥14.16 km/s across the jitter grid, versus a minimum of 0.73 km/s at 0.25/0.75. A circular edge-on 1 Jupiter mass predicts ≤0.235 km/s, 13 Jupiter masses ≤3.04 km/s for this host. None of the 12 usable Gaia spectra samples 0.44–0.48 or 0.89–0.93. Recheck ephemeris before use. These are diagnostic phases for these specific scenarios, not a complete observing plan or a claim that two velocities can validate a planet. An unresolved contaminant can leave the primary nearly stationary.
