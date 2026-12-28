# Public DACE velocities: exact targets, duplicate exposures, and orbit checks

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

8 December 2026. **Independent radial velocities disfavor the nominal 395-day Gaia orbit of Delta Pavonis. They also reinforce the previous rejections of HD 172051 and HD 59468. No new planet is verified.**

## Archive coverage

The anonymous [DACE spectroscopy endpoint](https://dace-query.readthedocs.io/en/latest/dace_query.spectroscopy.html) was queried for 25 names/aliases using only the public standard-processing and publication categories. Seven name requests returned data, representing six distinct targets, and 18 returned the archive's explicit “No radial velocities found … with the given filters” response. This includes the searched aliases for Gaia-ASOI-00080, 00976, Ross 196, Wolf 140, PM J12226+6058 A/B, KIC 4581084, Gaia-TROI-01147 and the wide Alpha Trianguli companion. The Gaia-4 control's numeric alias also received this response even though confirmed RVs exist elsewhere. This is coverage of one archive and the specified identifiers and filters, not an absence of public spectroscopy everywhere.

- **GJ 3313 / G 82-48:** the two names returned byte-identical data. The six DACE HARPS exposure filenames match the six ESO raw IDs individually. Their times also match the previous RVBank data within 66 s, and the same observations span 5.917 days. Different reductions change each velocity and error, not the sampled phase range (~0.56 m/s across this run for the nominal dark orbit). No new nights; this does not test the nominal 157 m/s semi-amplitude.

## Independent velocity tests

Nightly means retain the best single-exposure formal uncertainty, with 20 m/s extra scatter for the template comparisons. Offsets are independent by instrument/configuration/CCF mask, and an alternative grants separate offsets by programme too. Fits at the nominal period allow both signs for the astrometric node ambiguity (also allowed conservatively for the Gaia SB1 case). Claimed amplitudes for astrometric orbits assume a dark companion and the measured star's photocentre follows the primary. Conditional errors are not parameter uncertainties of a new joint orbital solution.

| Target | Gaia period / nominal RV semiamplitude | External check |
|---|---:|---|
| Delta Pavonis (HD 190248) | 394.68 d / 270.9 m/s | In 338 pre-upgrade HARPS night bins, the observed range is 16.9 m/s, and the fixed waveform fits **+1.2 ±3.6 m/s**. The pre-upgrade-only check avoids large post-upgrade commissioning excursions; with both eras, separate programme offsets give **+0.0 ±3.4 m/s** in 459 bins. |
| HD 59468 | 76.33 d / 556.6 m/s | In 165 HARPS bins across 5,301 days, **−0.2 ±2.7 m/s**. The pre-upgrade observations span 6.0 m/s against 1,113 m/s predicted on their dates. These are the same HARPS exposures as our previous ESO check; the DACE reduction and phase stress test are not new observations. |
| HD 172051 | 5.503 d / 162.9 m/s | **−0.7 ±2.8 m/s** in 109 HIRES/APF instrument-night bins over 8,456 days, separate from the HARPS and ESPRESSO runs already tested. Only the California Legacy Survey release was used for these two instruments, excluding earlier reductions of overlapping HIRES exposures. [California Legacy Survey](https://doi.org/10.3847/1538-4365/abe23c) |
| π Mensae, positive control | 2,172 d / 190.4 m/s | **−154 ±3 m/s** in 212 HARPS programme/night bins. The signed central Gaia template recovers a strong signal with the expected order of magnitude; the amplitude mismatch is not a joint orbit fit. [Known planetary system](https://exoplanetarchive.ipac.caltech.edu/overview/HD%2039091) |

For Delta Pavonis, HD 59468 and HD 172051 we also scanned 101 periods within ±5 catalogue period errors and let phase and periastron angle vary (80×90 grid, each of three eccentricities including the nominal value). For these sampled models, no curve at the catalogue-implied amplitude improved on separate constant velocities in the primary pre-upgrade Delta Pavonis test, or in the programme-offset tests for HD 59468 and HD 172051. This checks specified periods, amplitudes and sampled models, not arbitrarily narrow, highly eccentric periastron excursions or all companion masses. Delta Pavonis's Gaia orbit is itself low-significance (semimajor-axis significance 1.18); the 395-day check does not address the different, much longer acceleration signal in [Laliotis et al.](https://arxiv.org/abs/2302.10310).

**TYC 6462-304-1** is not a clean 1,171-day planetary lead. Under the nominal waveform, the expected range is about 11 m/s *within* each of two programmes. The eight public ESPRESSO velocities shift by more than 22 km/s overall between their extrema, and vary by 781 and 155 m/s within the two programmes. Treat a gross programme-to-programme difference as a warning, not corroboration. The published team also reports large variation for this source. These sparse data do not establish which physical or instrumental mechanism produced it. [Pasquini et al., Appendix A](https://doi.org/10.1051/0004-6361/202558768).

[Exact fit and archive diagnostics](inventory.jsonl#L30) · Query script (`query_dace_followup.py`) · Analysis script (`check_dace_followup.py`). Each archive response is retained alongside its request, UTC time and status. Reproduce in a new directory (query default plus `--extra`, then fit). No emails or observing requests.
