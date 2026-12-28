# TIC 297211249 / NOI-106050 — could spots mimic the HARPS velocities?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**Retain as a candidate.** No persuasive independent rotation signature at the transit period. A restricted two-spot example can fit the velocities and is not cleanly rejected by the line shape, though it needs large active regions and fits the brightness less well than a constant. This is not an activity detection or a validated planet. The 4.54-day transit was [listed previously](https://github.com/eumemic/exoplanets/blob/main/candidates/ephemerides.csv). See the [earlier velocity analysis](../noi106050-direct-20261211/RESULTS.md) and [host checks](../noi106050-host-20261211/RESULTS.md).

## Outside transit

Code (`check_noi106050_rotation.py`) · [all fits](inventory.jsonl#L4). BJD TDB. Freeze P=4.540849255452043 d, C=2460787.94455 from Gaia and TESS. Exclude ±0.08 d about primary, fit floating cosine and sine at P, P/2 and 2P separately in relative flux (ppt = 0.1%). Per camera/field/season zero points plus a seeing term for ASAS-SN, per object ID/calendar year offsets for ZTF. Joint fits assume the same fractional modulation in all bands. Use residual night sign flips (5000, shared across surveys) to estimate the tail of the fitted amplitude under a flat null. For sensitivity add a random-phase vector to replayed full-model coefficient errors and compare its length to their null 99th percentile. Equivalent to adding a sinusoid at fixed sampling and cuts for this linear fit; not an end-to-end injection. Not corrected for multiple tests, correlated nights or selection.

| Window | n | night bins | semi-amplitude at P (ppt) | flat replay tail | recovery 4 / 8 ppt |
|---|---:|---:|---:|---:|---:|
| HARPS BJD 2459377.5702–2459433.4939 | 70 ASAS + 40 ZTF | 33 | 2.47 | .521 | 30% / 93% |
| plus 30 days each side | 189 + 70 | 67 | 0.81 | .820 | 67% / 100% |

Three-day blocks give different sensitivities (55% and 83% at 4 ppt); exact percentages are illustrative. A hint near P/2 in ZTF (padded tail .016) is not independently strong in ASAS (.45). Full-series ASAS g, V, ZTF and Gaia G semi-amplitudes at P: 0.87, 2.25, 0.27, 0.91 ppt respectively. Long series constrain stable modulation, not short-lived spots.

TESS apertures (`check_noi106050_apertures.py`) · [fits](inventory.jsonl#L2) · pointing (`check_noi106050_pointing.py`) · [diagnostics](inventory.jsonl#L3). Sector 91 years after HARPS, 435 hourly medians, linear trend per contiguous segment. At P the central six pixels show 0.19 ppt (half-day block tail .57), wide aperture 0.66 and outer ring alone 3.35 ppt relative to the ring flux. Strongest 1–12 d periods are 6.57 d in the core and 4.31 d in the ring. The two brightest pixels have opposite P sine coefficients (+2.88 and −2.26 in flux units); centroid motion correlates with a separate star at .84/.85 after removing trends. Aperture/systematic contamination is plausible; no unique source assignment. This tests the weak modulation, not the primary transit.

## Counterexamples to an orbital interpretation of the velocity alone

Spot grid (`check_noi106050_spots.py`) · [fits](inventory.jsonl#L5) · shape test (`check_noi106050_spotshape.py`) · [results](inventory.jsonl#L6). First-order dark point regions, linear limb coefficient 0.65, radius 0.7575 solar, rotation at P or 2P (also ±5% grid). Project missing Gaussian absorption on the derivative of a Gaussian with the observed median HARPS width, local variance from second moments, minimum local sigma 1.2 km/s. Fit common missing-light scale to RVs and simultaneous ground data. Subtract the constant photometry chi-square. Fixed orbital sine plus flat brightness scores 9.44 (flat RV 44.27). Smaller is better; no parameter penalty, stellar jitter beyond 10 m/s floor, or full covariance modelling.

- Single spot at 80° latitude, 35° inclination, P: 9.18 RV + 5.23 brightness. Check measured HARPS profiles after projecting out continuum, slope, depth and all nightly shifts. Predicted shape perturbation scale 1, measured 0.18 with empirical night-sign scale 0.23; tension for this particular model.
- Two equal spots 180° apart in longitude, both at 70° latitude, 45° inclination, 2P: 8.31 + 4.40. Predicted shape scale 1, measured 0.59 with scale 0.70. Each would remove 8.26% of the total flux if at disk centre; only 6.27 ppt peak-to-peak variation in the sampled geometry. The approximation is especially questionable at this size. No evidence that this star actually hosts such a pair.

No calibrated odds: a broad spot grid has many more freedoms, and velocity and shape use the same photons. Missing physics includes finite regions, temperature-dependent line changes, faculae and convective shifts (see [Aigrain et al.](https://ora.ox.ac.uk/objects/uuid%3A7741e4d5-4885-4db3-a86d-2a69dae68812/files/r02870w87x) and [SOAP 2.0](https://arxiv.org/abs/1409.3594)). Stellar activity alone would still need an explanation for the separate transit-like dips. New velocities at the predicted phase in a different season with simultaneous photometry would be more decisive. No outreach.

Run the linked scripts in order (rotation, apertures, pointing, spots, spotshape) using a fresh DEST in the rotation module; existing output files are protected.
