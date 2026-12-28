# HIP 64443: absolute spectra test the false-positive near-twin

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **The absolute optical/near-IR spectrum adds evidence against the ordinary coeval near-twin, but the result is sensitive to the treatment of DR4 spectral errors. The separately retrieved Gaia epoch spectra cannot confirm the 61 m/s orbit. HIP 64443 remains a strong, unconfirmed candidate.** No outreach.

## The spectrum of one star versus a nearly equal-light pair

Use the exact Gaia source **6167087430874983552** and the 839.684 d, 0.092069 mas photocentre orbit from the [joint Gaia–CORALIE fit](../hip64443-joint-20261210/RESULTS.md), at the Gaia orbital parallax 15.3251 mas. Compare one visible star (allowing a dark orbiting body) with two coeval main-sequence stars whose light and mass ratios reproduce the same photocentre amplitude. Both hypotheses refit mass, metallicity, age and reddening without an arbitrary overall flux scale. The physically linked alternatives use the public [Li et al. spectrophotometric method](https://arxiv.org/abs/2611.29702), [spbin](https://github.com/jiadonglee/spbin/tree/ce08f605d1de841789b3d954049132b3f380cf87), commit `ce08f605d1de841789b3d954049132b3f380cf87`; the bundled NumPy stellar model is used, not the restricted Zenodo model files. Use release-specific [GaiaXPy](https://github.com/gaia-dpci/GaiaXPy) 3.0.0 calibration with propagated covariance on the 61-sample wavelength grid, plus three quality-vetted 2MASS bands from the same exact source. No SPHEREx data enter this test. Each fit retains the same observation mask and the emulator model covariance and log determinant. DR3 and DR4 share measurements and are not independent confirmations.

The score below is the difference in −2 log likelihood from the bright-pair fit to the dark fit. Positive favours one visible star. It is not a detection probability. The control binary is the published two-lined Gaia source **1303724304656566528** with independent APOGEE mass ratio ~0.905; the same constrained model recovers the luminous branch at q≈0.85. The planet control is the independently confirmed **Gaia-4 b**.

| XP data/error treatment | HIP 64443 | Gaia-4 b host | Known two-lined binary |
| --- | ---: | ---: | ---: |
| DR3, published covariance | +144.7 | +55.3 | −258.7 |
| DR4, published covariance only | −6424.6 | −348.2 | −843.3 |
| DR4, plus 2% per-channel error floor | +28.4 | −9.4 | −32.2 |
| DR4, plus 3% per-channel floor | +17.1 | +0.6 | −21.3 |
| DR4, plus 1% per-channel and 3% smoothly correlated floor | +9.5 | −30.5 | −60.4 |

The zero-floor DR4 row **fails the known-planet control** and gives χ² ≈15,666 or 9,242 for HIP 64443 (64 channels); neither fit is credible under that error model. Diagonal-only DR4 errors give the opposite sign, with χ²≈442 even for the better fit. DR3 and DR4 recovered fluxes for HIP 64443 differ by up to ~5% on this grid, versus typical DR4 nominal sample errors of 0.3–0.5%; the discrepancy need not be solely instrumental or uniquely attributable to either release. The added floors are sensitivity tests, not published uncertainty or tuned classification thresholds. At 2% the single-star branch has a **0.786-solar-mass** primary and implies a **3.08-Jupiter-mass** dark body given the astrometric orbit, while the near-twin has **0.686 and 0.684 solar masses** and a G-band flux ratio of **0.985**. At the same floor, leaving 2MASS out still favours one visible star by 25.4. This is supplementary evidence against tested ordinary near-twins, not an exclusion of other unresolved systems. [DR3 fits](inventory.jsonl#L65) · [DR4 floor tests](inventory.jsonl#L73) · [DR4 correlated systematics](inventory.jsonl#L74).

## Recovered Gaia radial-velocity spectra

The [Gaia RVS archive](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_spectrum.html) now delivered the mean spectrum and **32** exact-ID epochs. Match every transit by ID and timestamp against the released velocities. Keep **28 spectra across 19 visits** after rejecting contamination, deblending and invalid or double-star-assumed velocities. At the fixed joint clock, fitting the **published individual velocities** yields **56 ± 134 m/s** (visit-block 95% range −200 to +308 m/s). A **direct Ca-triplet shift** using the mean RVS template yields **−163 ± 312 m/s**; both methods have worse held-out visit scores than a model without the orbit. An additive 61 m/s injection at the velocity-series stage is far below the observed uncertainty. The pipeline and direct shifts share the same spectra, and the direct shifts also share a template; they are not independent detections. No new Doppler confirmation and no exclusion of the CORALIE signal. [RVS analysis and inputs](inventory.jsonl#L75).

**Decision:** retain HIP 64443 at the top for independent planet-mass follow-up; do not promote it to confirmed. An independently calibrated optical/infrared spectrum or spatial test of the ~25–31 mas alternative would improve the companion-light check. An independent precise RV series would test the ~840 d motion. No emails or observing requests.

The analysis used absolute spectrum fits (`check_hip64443_absolute_sed.py`) (`--smooth-calibration` for the correlated-floor tests), Gaia epoch line check (`check_hip64443_epoch_lines.py`), and the archive query receipts in this folder. Use fresh output filenames.
