# HIP 64443: the full CORALIE spectra narrow the stellar-blend alternatives

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **The newer spectra reproduce the Doppler wobble. Tests that discard its average shift disfavour the tested slower-rotation twin models, but permit faster-rotation variants.** No planet confirmation and no outreach.

## The velocity is reproducible in newer CORALIE, not across both eras

Retrieve 24 good target-matched spectra from the [ESO CORALIE Phase 3 release](https://www.eso.org/rm/api/v1/public/releaseDescriptions/259): 13 C14 nights and 11 C98 exposures on eight nights. Check the target, raw-exposure identity, BJD, pipeline velocity and archive byte count before extracting flux. Use one fixed systemic shift per configuration, never the pipeline velocity of an individual epoch. The one C07 visit does not constrain a within-era velocity. Fit local shift, width, baseline and line depth, and compare the earlier joint orbit's fixed 839.684-day waveform with a trend alone.

- **C14:** 1,102 lines recover **58.65 ± 5.54 m/s**, where the uncertainty is from whole-night signed residual replays conditional on the fixed clock. Fits of the velocity amplitude withholding one night at a time improve from **57.43 to 19.38 m/s** RMS. Those tests use a fixed early extraction template; a separate leave-night-out extraction returns **68.66 ± 5.73 m/s** and **66.30 to 20.30 m/s**. The C14 red-minus-blue difference is −18.49 ± 11.49 m/s with the fixed template, not compelling proof of a perfectly rigid wavelength-independent shift.
- **C98:** 1,089 lines recover **1.10 ± 24.88 m/s** on the same clock, or **5.62 ± 28.32 m/s** on the alternative extraction. Withholding nights does not improve the fit over a trend in this line extraction; this is weaker agreement than the earlier whole-spectrum cross-correlation with the same instrument. This new extraction is not independent observing data.

[Exact exposure plan](inventory.jsonl#L101) · [Measured velocities and injections](inventory.jsonl#L50) · [Alternate templates](inventory.jsonl#L53).

## Hold the apparent velocity fixed; test the shape of the lines

Use the coeval near-equal-light stellar solution from the earlier optical fit and [PHOENIX synthetic atmospheres](https://arxiv.org/abs/1303.5632) with the appropriate instrumental broadening. At 0.5 km/s relative semi-amplitude, the equal-width models shift by only 1–2 m/s; adding 4 km/s projected rotation to one component lets the same model generate about 62 m/s. Comparing the line-velocity pattern in 72 spectral windows gives no consistent improvement from that rotating model over a rigid common shift. In particular these are not 72 independent dates. [Synthesis](inventory.jsonl#L99) · [window-velocity holdouts](inventory.jsonl#L100).

The new test uses normalized **flux** rather than the measured shift of each line. Match each synthetic line to the early six-night template, with a restricted wavelength adjustment and a depth/shape agreement cut independent of later spectra. Project away local continuum, depth, rigid shift and optionally width. Test for the remaining orbital distortion using an alternate luminous near-face-on orbital clock, and adjust each binary's relative velocity to generate the same 58.65 m/s apparent translation in the accepted templates. The reference amplitude is matched at the extrema of the normalized velocity waveform, not fitted to the profile distortion. For this calibrated sequence the synthetic shape is scored at scale **1**; a profile that only translates is scale **0**.

| Extra projected rotation in one star | Relative velocity semi-amplitude to reproduce 58.65 m/s | Observed shape scale when width is projected out | Conditional 95% interval with calibration proxies |
| ---: | ---: | ---: | ---: |
| 2 km/s | 1.947 km/s | 0.092 | −0.092–0.172 |
| 3 km/s | 0.928 km/s | 0.348 | 0.012–0.500 |
| 4 km/s | 0.559 km/s | 0.446 | −0.095–0.861 |
| 5 km/s | 0.392 km/s | 0.575 | −0.095–1.128 |
| 6 km/s | 0.304 km/s | 0.698 | −0.167–1.369 |
| 8 km/s | 0.222 km/s | 0.861 | 0.036–1.616 |

Calibration proxies are the barycentric correction and its square plus pipeline CCF FWHM and bisector. The last two can absorb real distortion as well as artefacts; treat this as sensitivity, not a model preference in itself. At 4 km/s the nominal interval is 0.134–0.757 but becomes −0.222–0.795 without the highest-leverage night (about 43% of nominal signal leverage before adding proxies). At 6 and 8 km/s, omitting that night allows either 0 or 1. No frozen matching twin beats the rigid model in all three overlapping forward tests; for the 8 km/s model the differences are approximately +0.006%, −0.074%, and −0.464% in held-out squared error. The size of those differences and use of shared data prevent an independent classification.

With the empirical stellar templates, a synthetic rigid 60 m/s translation moves the nominal shape coefficient by <0.001 in every trial after shift projection; adding the exact template distortion moves its coefficient by one by construction. The reported intervals use all 8,192 possible whole-night signs and depend on the assumed residual model. They do not simulate orbit-coherent errors, uncertain atmospheric spectra, or a full family of companion models. The signed shape residual alone is not evidence that a secondary has been seen. [Full diagnostics and tests](inventory.jsonl#L56) · reproducible flux-shape code (`check_hip64443_flux_shape.py`).

**Decision:** HIP 64443 remains an unconfirmed candidate. A repeatable average Doppler shift is not enough: a narrow range of near-equal-light models can produce it through changes in unresolved line profiles. The oldest CORALIE exposures do not establish an independent precise result; a precision series from a separate spectrograph, or a resolved limit at the roughly 25–31 mas separation predicted by the twin model, would test the remaining ambiguity more directly than another fit to the same archived profiles. [Joint-fit and angular scale](../hip64443-joint-20261210/RESULTS.md).
