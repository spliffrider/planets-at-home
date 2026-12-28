# Gaia × ground velocity standards: two short-period dark orbits fail

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **Independent spectra do not support the nominal 106.56-day orbit for HIP 83919 or the 88.16-day orbit for HIP 13934.** The same procedure recovers several known planets. No new planet verified and no outreach.

## Search and reproducibility

Use the [Soubiran et al. radial velocity standards](https://arxiv.org/abs/1804.09370), including the saved [original measurement table delivery](../gj3313-vetting-20261208/inventory.jsonl#L94) and four exact-source deliveries. The main measurement export stops after 18,000 product rows; it is not the full catalogue. The saved cross-match starts from 4,813 standard stars, yielding 94 distinct sources with orbit rows by retained Gaia ID and 85 after a conservative 1″ epoch-adjusted check. Usable tabulated measurements exist here to fit **28 rows on 17 stars** (ten with full published epoch inventory in these saved subsets). Repeated source IDs/alternative Gaia orbit rows do not count as separate detections. No remaining object is considered to have no velocity data merely because it was not present in the capped export. New exact VizieR requests for relevant extra epochs timed out or were reset. [Full fits, per-epoch inputs and audit](inventory.jsonl#L61).

Use an additive zero point per spectrograph and mask, an optional drift, nightly bins, either node sign, and velocity floors of 5, 20 and 50 m/s. Finite uncertainties below are conditional on fixed Gaia orbital elements, measured residual scatter and a 20 m/s floor. The source catalogue reports Julian dates rounded to one day; a ±0.5-day common time perturbation changes the fitted test amplitudes by <0.2 m/s for the two decisive cases. This is not a model of every date's error, but the time precision suffices for the tens-to-hundreds of m/s comparisons at ~90–107 days. The source position uses the exact ID plus propagated catalogue position, not a match by apparent brightness.

## Where a proposed orbit fails

| Target | Gaia template | Predicted dark-companion semi-amplitude | Measured signed semi-amplitude |
| --- | ---: | ---: | ---: |
| HIP 83919 / Gaia-ASOI-06741 | 106.56 days | 210.2 m/s | −3.1 ± 5.5 m/s, 25 of 26 published epochs |
| HIP 13934 / Gaia-ASOI-06575 | 88.16 days | 218.9 m/s | −0.4 ± 7.9 m/s, all 16 published epochs |
| HD 26736 / Gaia-ASOI-02085, nominal row | 1321.20 days | 86.0 m/s | −2.7 ± 10.6 m/s, all 70 published epochs |

Holding eccentricity and argument at the nominal values, test 240 phases at 41 periods across ±2 times the reported period errors, and both signs of the velocity. At a deliberately loose 50 m/s floor, **even the best full-amplitude phase worsens χ² by 151 and 84** for HIP 83919 and HIP 13934, respectively, versus offsets plus a drift. Letting amplitude float as well does not uncover a useful similar-period signal. This rejects the **specific dark-photocentre orbital interpretations**, not every possible low-amplitude orbit or luminous blend. NASA exact-ID/position checks for both are empty, and corrected ESO HARPS cone queries yield no extra spectra for them; the same ESO query returns an exact HD 26736 spectrum. [Phase stress test](inventory.jsonl#L59) · [HIP 83919 archive receipt](inventory.jsonl#L51) · [HIP 13934 archive receipt](inventory.jsonl#L15).

## The controls and a novelty trap

The fixed Gaia template recovers ≈84 m/s on 53 archived measurements for [14 Her](https://exoplanetarchive.ipac.caltech.edu/overview/14Her), ≈48 m/s on 49 for [HD 29021](https://exoplanetarchive.ipac.caltech.edu/overview/HD%2029021), and ≈77 m/s on 24 for [HD 50554](inventory.jsonl#L36). These are known systems. The strong ≈836 m/s repeat on HIP 72336 is ≈105 Jupiter masses on a one-solar-mass dark-companion assumption, not a planet on that model; its Gaia joint spectroscopic/astrometric solution and alternative fit refer to the same orbit.

**Do not veto HD 26736 or claim it as new.** For this star, shifting phase and period does recover an orbit-like signal. Using the **already published** 1,446-day period and 0.28 eccentricity, with a free phase and argument in the ground data, gives ~81 m/s and improves χ² by 254 over a drift at the 20 m/s floor. The [Gaia team's discovery paper](https://exoplanetarchive.ipac.caltech.edu/docs/DR4-DPACP-292-The_Exoplanet_Candidate_Catalogue.pdf#page=20) had **already validated** the companion using overlapping SOPHIE data plus HIRES and HARPS. The [NASA query](inventory.jsonl#L25) returns zero here despite the published result. This illustrates both how a fixed catalogue ephemeris can yield a false veto and how a catalogue absence can give a false novelty claim.

The new screen does not promote a candidate above HIP 64443 or TIC 144820018. Reproduce with batch velocity fitting (`check_rv_standards_batch.py`), free phase tests (`check_rv_standards_phase_stress.py`), and follow-up queries (`query_rv_standard_transfer.py`), using fresh output paths. No public announcement or observing request.
