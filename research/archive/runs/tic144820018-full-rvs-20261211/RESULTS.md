# TIC 144820018: do multiple spectral lines support the same motion?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No robust mass discrimination.** On chronological visit blocks, fitting a moderate stellar orbit to the training velocities did not improve prediction of the full withheld Gaia spectra with any of four templates. Other splits sometimes favour the stellar orbit. The calcium triplet and weaker lines don't agree, but those weaker lines alone have little information. No independent new velocities or planet confirmation.

## Reproduction and model

Model retrieval (`query_144820018_phoenix.py`) · spectral comparison (`check_144820018_full_rvs.py`) · [fits and hashes](inventory.jsonl#L12) · injections (`check_144820018_full_injections.py`) · [results](inventory.jsonl#L3) · orbit selection inside each split (`check_144820018_spectral_folds.py`) · [folds](inventory.jsonl#L2). Run with new output paths to preserve immutable records.

Use 12 valid [Gaia DR4 epoch RVS spectra](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_spectroscopy/ssec_dm_rvs_epoch_spectrum.html) at source 5329091830578000512, 10 visits separated by >0.8 days. Verify all 14 original transit IDs and times against the velocity table before cutting. The seven unde-blended spectra span six visits. Use the barycentric 846–870 nm grid (961 samples), 3.910760902 d apparent period, BJD TDB 2458520.704831022. No new observations. The same photons fed the published velocities.

Use [PHOENIX synthetic spectra](https://phoenix.astro.physik.uni-goettingen.de/) at 6200 K, log g=4.5, solar metallicity, and three variations: log g=4.0, 6000 K, 6400 K. Check the FITS headers and vacuum calcium minima. Convolve with a Gaussian on a log-wavelength grid (11–50 km/s sigma bank for combined instrumental and stellar broadening). Search systemic velocity −42 to +42 km/s in 0.5 km/s steps and profile out one shared line-depth scale; remove local level and slope per epoch and spectral region, weighting by published errors. Calcium regions are ±0.58 nm; use remaining 1 nm bin fragments with ≥8 bins and ≥6 valid samples. Repeat separately on calcium only, other wavelengths and individual calcium lines. Independent nuisance fits mean the differences are not additive. Correlated errors, instrument effects, imperfect spectral matching and sparse visits preclude reading these weighted residual sums as calibrated probabilities.

## Six earlier stellar examples

Replay the [moderate eccentric examples](../tic144820018-tidal-20261211/inventory.jsonl#L4) including their eclipse epoch and inclination. Negative Δ means better than a nonmoving spectrum. Illustrative nominal results:

| Track | Full Δ | Calcium Δ | Remaining wavelengths Δ |
|---|---:|---:|---:|
| 80 Jupiter masses, e=0.55 | −1.09 | −3.13 | +1.77 |
| 80, e=0.65 | −2.70 | −3.99 | +1.41 |
| 100, e=0.65 | −2.59 | −4.07 | +1.59 |
| 80, circular | +8.13 | +6.56 | +3.03 |
| 1, circular | +0.03 | +0.03 | 0.00 |

Dropping the latest visit reverses the nominal 80/e=0.65 preference (Δ +0.34). Removing the 866 nm region reduces the best gain over the six alternatives to 0.38, versus 2.70 for the full band. This wavelength check is retrospective. The controls do not show the 866 nm feature is spurious.

Inject exact trajectories into the nominal fitted template with full-visit residuals from the stationary model, re-fit nuisance parameters for all 1,024 visit signs. At a fixed-track one-sided 5% threshold, recovery is 5.9% for a circular 1 Jupiter mass, 15.7% at 13, 91.6% at 80; for the eccentric 80/e=0.55 and 80/e=0.65 cases it is 71.7% and 50.1%. Six-template null replays beat or equal the observed maximum in 7.1% of full-band trials, 27.4% without 866 nm. Diagnostic only: this fixes previously chosen tracks, assumes symmetric residuals and does not repeat the original selection or search the population.

## Model selection inside the holdout

Re-select among 2,564 edge-on geometries (80 or 100 Jupiter masses, e≤0.65, maximum possible eclipse ≥3.2 h) using only training pipeline velocities with a 5 km/s extra uncertainty. Refit spectral nuisance parameters only on the training spectra. Do not select by test spectral score. This duration screen is not a full eclipse fit. A noiseless 80/e=0.55 test on the actual times recovers the injected orbit and improves predictions in all three chronological folds.

Across all four atmosphere templates the three chronological folds give a combined full-band Δ of **+0.71 to +6.06**. Interleaving visits instead gives **−2.12 to −1.12**. Leave-one-visit-out gives **−3.06 to +2.59**. Wavelengths outside the calcium regions consistently fare worse for the stellar model, but show far less total absorption-line signal. These are repeated splits of the same observations. The stellar alternatives are not reliably detected or excluded, and the original transit still lacks an informative mass measurement. No outreach.
