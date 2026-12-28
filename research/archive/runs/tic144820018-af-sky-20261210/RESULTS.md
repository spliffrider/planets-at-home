# TIC 144820018: Gaia disfavors wider false positives, but does not measure a planet mass

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

**No stable companion image feature.** Across both tested detector calibrations, a secondary profile with 1% of the primary's height and a separation of 160 mas was recovered in at least 99% of whole-visit replays in the tested directions, with the synthetic signal added before refitting the primary profile. Close fainter blends remain viable. Out-of-eclipse astrometry does not show a reproducible 3.91076-day or 7.82152-day wobble; it is not sensitive to a Jupiter-mass, brown-dwarf-mass, or many stellar-mass companions. No new planet confirmed.

## What the actual Gaia pixels can distinguish

Use the [Gaia DR4 epoch-image products](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_image.html), verifying the exact Gaia source **5329091830578000512** and raw payload checksums. Retain 668 usable AF CCD windows on 53 distinct visit groups after removing the two eclipse visits and other phases within ±0.10 d of the frozen transit. Fit each primary's centre, asymmetric sampling offset, width, wings and local background using the existing single-profile pipeline. The width/wing model describes a common symmetric profile, not a fully calibrated Gaia optical response. Companion templates project fixed sky locations through the measured scan angles into the AF samples (about 59 mas along scan). Evaluate 480 grid points (40–450 mas, 30 directions each), plus five pre-existing comparison vectors. Fit separate detector-dependence terms for the two Gaia telescopes, applying each nuisance model only to the other visit fold before the overall grid search; time holdouts also freeze the training nuisance fit. An alternative claims a feature is at a fixed detector offset instead of a fixed place on the sky.

The two detector calibrations prefer different sky positions (225 mas at PA 96°, and 135 mas at PA 48°). Their peak heights are **0.29% and 0.55%** of the primary. Neither maximum is unusual when the grid is replayed with signs permuted by whole visit (tail fractions **0.51 and 0.33**). Those fractions are not astrophysical false-positive probabilities. Fitting a position on one group does not identify a consistent position on withheld time groups or the other telescope. On the existing HATS755-013 **image-profile control** both calibrations recover the pre-existing 220 mas / 267° feature, at **3.4–3.5%**; it need not be a physical star or a planet to serve as a detector check. On TIC 144820018, the pre-existing Sky Mapper suggestion at 200 mas / 195° fits **0.05–0.07%** of peak height; the two conditional 95% upper ends are only **0.25–0.26%**.

### Can such a source hide enough light to explain the dip?

For each trial below inject a shifted copy with the same assumed optical profile into **all 668 actual windows**, refit the primary, then replay detection **anywhere in the grid** with visit-correlated noise. A matched same-response secondary's profile ratio is a proxy for light fraction; a real source of different colour or a different window response need not follow it. Since even a total eclipse cannot remove more light than a source contributes, the approximately 1.0–1.4% Gaia dips require at least that much total light from an alternate source before eclipse. A partial eclipse needs more. Tests are conditional on this template, no appreciable motion *relative to the target* across the Gaia mission, and the noise model; they are neither a complete all-sky exclusion nor a measured binary occurrence probability.

| Injected separation and profile height relative to primary | Recovery across tested PA(s) and nuisance models |
|---|---:|
| 70 mas, 2.5% (one direction) | 63–84% |
| 90 mas, 1.4% (one direction) | 60–67% |
| 110 mas, 1.4% (one direction) | 97–99% |
| 135 mas, 1.0% (one direction) | 94–95% |
| 160 mas, 1.0% (four directions) | 99–100% |
| 200 mas, 1.4% (one direction) | 100% |

Across all 30 angles of the **linear** grid at 160 mas and 1% profile height the minimum power is ~99%. Four full injection angles check the local approximation. At 70 mas the returned radius or angle often misses the input even when the signal is flagged; at 40 mas even a 5% linear companion is recovered only about 13–27% of the time on average. A near-equal pair inside an unresolved line shape or an unrelated near-coincident star can escape the test. The tests do not search for an AU-scale companion moving relative to the primary, and are not an angular measurement of a dark object eclipsing the main star. [Grid and device holdouts](inventory.jsonl#L4) · [Raw-window injections](inventory.jsonl#L2) · [Image-profile control](inventory.jsonl#L3).

## An independent check of a companion on the same clock

Use the exact Gaia source's [along-scan epoch astrometry](https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_astrometry/ssec_dm_epoch_astrometry.html), not an across-scan predicted position. Fit standard position, proper motion, parallax and colour nuisance terms, then test a circular, edge-on orbit with conjunction at the frozen transit epoch. The standard sample uses 86 crossings across 53 groups; a flagged-window and transit-robust cut uses 85 across 52. This uses the same Gaia photon stream but a different observable than the above image-profile test. The standard fit at the nominal 0.08 mas error floor gives semimajor amplitudes **22 and 19 µas** at P and 2P, without robust transfer to earlier/later or alternating visit groups. Even a free-phase circular orbit improves the weighted in-sample loss by only 1.6 and 1.1 at those periods.

Inject the reflex of a *dark* companion around the nominal 1.15-solar-mass target at the catalogue parallax (1.7478 mas), using the actual scan angles and signs of whole residual visit groups. A 13-Jupiter-mass companion produces only **0.95 µas** at P or **1.51 µas** at 2P; this statistic recovers it in just about **5%** of nominal replays, the null rate. At 80 Jupiter masses the recovery is **7% or 13%** respectively. At 350 Jupiter masses it is **36% or 91%**, but only under the dark-companion, circular-conjunction assumptions; luminosity of whatever moves can cancel much of the photocentre signal. The astrometry cannot independently test the mass around the star or exclude all eclipsing binaries. [Computed amplitudes, actual visit holdouts and injection power](inventory.jsonl#L5).

## Additional image archives

The [IRSA positional Spitzer SIA query](https://irsa.ipac.caltech.edu/ibe/sia.html) has no returned covering images in the tested MJD interval 56500–58700; identical product/position syntax returns exact OB180524 imaging for the positive control. A covering Las Cumbres search returns zero actual level-91 entries in its response. The NOIRLab calibrated, raw and DELVE SIA replies, including the control, state **QUERY_STATUS=ERROR** (“Cannot connect to database”); do not treat these as archive non-detections. Gaia's stronger on-target case doesn't resolve the lack of high-precision spectra or constrain close, differently coloured blends. No observing requests or messages sent.

The two analyses used the full Gaia profile grid (`check_144820018_full_af_sky.py`) (also run separately with `--control` and `--full`) and the photocentre replay (`check_144820018_photocentre_clock.py`).
