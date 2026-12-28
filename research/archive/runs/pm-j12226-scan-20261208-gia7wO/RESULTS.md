# PM J12226+6058 A/B: does the visible neighbour explain the 439-day wobble?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **The wobble survives removing neighbour-aligned scans and has no corresponding signal in the neighbour's positions.** This makes a simple contamination explanation less likely but does not measure a companion mass or establish a planet. No outreach.

## The actual Gaia scans

Reused the successful [ESA epoch-astrometry payload of the A component](../doppler-signal-first-20261208/inventory.jsonl#L3), which the previous archive re-query failed to retrieve. Verified the full numeric source ID, `1581821822164588416`. The newly retrieved B scan payload matches ID `1581821817869948416` and the SIMBAD A/B cross-identification. We propagate both positions by their own proper motion from J2017.5. Separation varies between **2.764″ and 2.789″** over A's scans. The neighbour's centre never falls inside the nominal Gaia AF box; that does not bound wings, window conflicts, or other nearby light. [Gaia scan-angle systematics](https://doi.org/10.1051/0004-6361/202245353).

Aggregate AGIS-used AF CCDs with the same 25 µas floor as earlier work. Keep entire visits in five grouped time-block test sets. For each cut re-fit from scratch without using the catalogue period (20–5,000 d); evaluate with held-out measured positions, not predictions on training rows. The geometry mask removes scans within the stated angle of **either** projected detector axis, determined without using astrometric residuals. The strict run also uses robust AF clipping and retains only unblended, single-peak rows with CCD flags 0 or 8192.

| Selection | Transits / visits | No orbit → Keplerian held-out RMS (µas) | Five-block periods (days) |
|---|---:|---:|---:|
| Broad, all angles | 91 / 53 | 104.6 → 53.8 | 430–440 |
| Broad, remove within 10° | 69 / 40 | 107.2 → 51.0 | 437–443 |
| Broad, remove within 15° | 65 / 38 | 111.2 → 51.9 | 436–443 |
| Strict, remove within 10° | 67 / 40 | 104.8 → 50.6 | 439–444 |

At 10°, scan harmonics alone give 113.8 µas on the broad sample; orbit plus harmonics gives 59.5 µas and still beats the no-orbit benchmark. The uncut orbit evaluated on the same broad 10° test rows gives 53.7 µas. Sixteen random deletion sets match the geometry cut's deletion count within each time block, all evaluated on the same clean test rows; median held-out orbital RMS is 57.9 µas (range 50.5–63.8); only one is as good as the geometry cut. These are exploratory controls, not discovery probabilities. The broad 10° orbital fit also beats the no-orbit model at all six chronological cutoffs; the stricter cuts can make the earliest extrapolation fail. [Broad fit](inventory.jsonl#L5) · [strict fit](inventory.jsonl#L51) · [individual scan geometry](inventory.jsonl#L4).

## Neighbour control and same-visit photometry

**80 unique paired transits across 47 visits** have matching scan directions and timestamps within 45 s. The same five time-block splits are used for each component on these pairs. Impose A's 439.15-day waveform (period, eccentricity and phase fixed from the catalogue; independent sky-projection coefficients for A and B fitted only on training data). A's error drops **112.8 → 57.3 µas**; B's is effectively unchanged at **117.6 → 118.3 µas**. An unrestricted orbit also makes B's forecast worse (146.5 µas). A's fixed-orbit residual and B's no-orbit residual have rank correlation −0.01. A shared wobble in the measured A/B positions is not detected; leakage confined to A is not ruled out merely by B. [Paired astrometry](inventory.jsonl#L33).

The public [Gaia epoch photometry](https://gaia.aip.de/metadata/gaiadr4/epoch_photometry/) partitions supply **87** unambiguous simultaneous G-band measurements on A's astrometric scans. Median B/A flux is **9.06%**; robust G scatter is **4.15 mmag** for A and **6.75 mmag** for B. On identical test rows, ordinary astrometry alone gives 107.5 µas; with a model of measured flux changes projected along the scan it gives 126.1 µas. Adding flux plus scan-angle terms to an orbit worsens held-out RMS from 55.8 to 64.2 µas. The measured brightness variations do not provide a simple alternative to the orbit. [Paired photometry and predictions](inventory.jsonl#L35) · [matched measurements](inventory.jsonl#L34).

## Could an unresolved star still mimic it?

The [Gaia orbit-validation population model](https://arxiv.org/html/2612.06171v1) reports `p_dark=0.595` for this source, not a 59.5% detection probability. The [Gaia NSS mass solution](inventory.jsonl#L26) leaves companion mass open from 0.0031 to 0.4115 solar masses under its model; the `m2` field is blank, not zero. The [dark inversion](../validation-rv-20261208-oc2HfK/RESULTS.md) of 3.80 Jupiters is conditional. The newly queried [Mercator/HERMES](https://mercatorvo.ster.kuleuven.be/hermes/q/ssa/info) and [CFHT](https://www.cadc.hia-iha.nrc-cnrc.gc.ca/en/doc/tap/) archives returned no spectra in the searched 45″ regions. This is coverage of those queries, not proof of no public data anywhere.

Recovered all **35 Gaia RVS epoch spectra**, matched to the published velocity transit IDs and times. Compared three calcium line cores under a single-star profile versus two identical intrinsic line profiles shifted according to the astrometric orbit, with the optical flux fraction necessary to cancel most of the binary's barycentric displacement. Granted both models the same epoch-local continuum freedom. Tested Gaussian and Voigt profiles, both velocity signs, and RVS-to-G companion flux-ratio changes of ±20%. In tested near-twin examples (0.42+0.40 and 0.50+0.45 solar masses), even the best of these models has Δχ² between +21 and +42 on all 35 spectra, but just **+1.8 to +11.9** on the 14 spectra with no deblended CCDs, depending on line shape. Lower-mass optical cancellation toy scenarios have even less leverage. These are descriptive differences using quoted per-pixel errors with an extra floor, not significance levels; spectral pixel correlations, unknown component templates and deblending dependence preclude excluding stellar alternatives. An actual second spectrum has not been detected, and the Gaia velocities remain too noisy to test the dark hypothesis. [Phase-resolved fits](inventory.jsonl#L38) · [Gaia RVS processing and caveats](https://arxiv.org/html/2612.04042v1).

The geometry and matched-epoch checks used `check_pm_j12226_scan.py`, four runs using `--controls 16`, `--strict`, `--photometry`, and `--paired-astrometry`; the spectra with `check_pm_j12226_epoch_spectra.py`. Files are recorded separately and inputs remain untouched. Data: ESA Gaia, processed by DPAC.
