# Gaia transit candidates matched by HARPS telescope pointing

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

8 December 2026. **No new planet verified. TOI-7637.01 is the strongest candidate for follow-up in this pass.** It is a previously listed candidate, not an original transit discovery.

The [pointing cross-match](inventory.jsonl#L210) uses 6,319 groups from the [ESO HARPS radial-velocity archive](https://www.eso.org/qi/catalog/show/416), each with at least three reported velocities with pipeline errors below 100 m/s. Match exact telescope target coordinates within 4″ of the Gaia position at the catalogue epoch or propagated to J2000. There are 51 Gaia transit sources in the pointing overlap, seven not found by the prior name-based search. All seven have no positional match within 2″ in the pinned NASA confirmed-host snapshot; that is an archive check, not an exhaustive novelty claim. Counts refer to distinct Gaia sources, not new detections.

## TOI-7637.01 / Gaia-TROI-00764

Exact Gaia DR4 source `5608352631375782400`; TOI `7637.01`, TIC `53596439`. [NASA's TOI query](inventory.jsonl#L50) returns PC (planet candidate); a [fresh confirmed-planets query](inventory.jsonl#L42) returned no source in the queried ±0.006° position box. Seven [HARPS exposures](inventory.jsonl#L40) under the alias `HATS601-059` agree with the exact Gaia pointing to within 0.1″. Gaia gives a 5.91611-day transit, and the [TESS–Gaia Light Curve](https://archive.stsci.edu/hlsp/tglc) aperture medians in sectors 6, 7 and 33 are 11.65, 13.13 and 11.69 ppt. The local timing fit uses eight early-sector transits, and four later sector 33 events land 28.5 minutes RMS from that extrapolation (transit duration ~219 min). Those events were located in windows around Gaia's predicted times; this is not a blind period search. No comparable secondary eclipse is apparent at half phase in these data. The PSF extraction gives somewhat shallower transits; this is not a resolved blend check.

At the Gaia transit phase, the circular fixed-phase HARPS fit gives **K = 83.8 ± 6.1 m/s**, allowing independent zero points for the April, September and November 2016 groups and adding 10 m/s jitter. At 20 m/s jitter the result is 83.7 ± 10.4 m/s. Using the early-TESS or TOI clock with the 10 m/s floor gives 84.5 ± 6.1 or 84.0 ± 6.1 m/s. Assuming the occultation and velocities arise on the same star, a circular, nearly edge-on orbit, and Gaia's nominal host mass 1.15 solar masses, that implies **about 0.82 Jupiter masses**. The months-apart measurements include only one night in November; the separate-offset fit derives the phase contrast from April and September.

The archived all-order line profile reproduces the catalogue shifts to within 0.8 m/s with a wide, flat-continuum fit. Separate blue and green windows give positive amplitudes in the wide-window tests, but not mutually consistent estimates across all reductions; the red fits are unstable. Band errors here are scaled pipeline errors, not an independent calibration. The whole-spectrum result is a good reason to vet this candidate, not proof the same spectrum is shifting rigidly. A second spectrograph or robust mask/order checks plus deblended photometry would materially improve the case.

[Phase fits and TESS events](inventory.jsonl#L211) · [run offsets and line-shape nuisance terms](inventory.jsonl#L46) · [wavelength-band fits](inventory.jsonl#L38) · [photometry download receipts](inventory.jsonl#L212).

## Other leads

- **Gaia-TROI-01239 / HATS772-095:** the counted TESS sectors 11 and 38 both show a ~7.6-ppt aperture dip at the 4.274-day Gaia clock. Three HARPS nights span 354 m/s, but do **not** follow the Gaia-phased circular orbit (χ² 242 for one residual degree of freedom with 10 m/s added jitter). The line widths and asymmetries vary; a free-phase sinusoid fits three parameters to three points and proves nothing. Photometric lead only.
- **Gaia-TROI-01242 / HATS772-186:** the 1.58 km/s outlying RV changes back in ~45 minutes; its line is broader and highly asymmetric compared with the adjacent exposure. The remaining velocities do not match a positive circular signal at Gaia's phase. Two TESS sectors show no comparable dip at the fixed 2.142-day Gaia clock; that does not exclude other timings. Not a leading target.
- **Gaia-TROI-00810 / TOI-7721.01:** three same-instrument nights give 44.5 ± 8.7 m/s at the Gaia clock with a 10 m/s floor. One residual degree of freedom, poorer agreement at the TOI clock and an inconclusive fixed-clock TESS sector 37 make this lower priority.
- **Gaia-TROI-00688 / TOI-3119.01:** the 10.8 km/s span and much better fit near the doubled period are evidence for a binary rather than a planet at the Gaia period. Three velocities do not determine the orbit.
- **Gaia-TROI-00767 / TOI-4799.01:** a fixed-phase circular fit leaves large residuals even with independent zero points across the June 2015 fibre change. No planet confirmation.
- **Gaia-TROI-00830 / TOI-5914.01:** consistent with the [existing analysis](../toi5914-clock-20261208-iicOsf/RESULTS.md); not independent of those six HARPS measurements.

No outreach.
