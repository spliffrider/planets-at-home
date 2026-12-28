# TIC 144820018: do independent ground data distinguish the eclipse shapes?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **No. The ASAS-SN data recover the dimming but do not distinguish a planet crossing the Gaia star from a close blended stellar eclipse.** The wider, diluted profiles score slightly better in these ground data; this is not strong or robust enough evidence to classify a binary. Earlier withheld TESS data weakly prefer the smaller-shape family. Neither instrument provides a mass here.

## What was held fixed

- Read the actual [TESS-trained radius, impact parameter, scaled separation and epoch](../gaia-5329-resolved-20261208-naqq78d9/inventory.jsonl#L50) and the [equal-eclipse binary geometry](../tic144820018-doubled-period-20261210/inventory.jsonl#L5). Both geometries used only TESS sectors **8, 9, 35, 36**, not 62/63 or any ground measurements. The orbital clock is **3.910760902 d** with BJD(TDB) **2458520.704831022**; the doubled-period binary has two equal eclipses separated by the apparent period. Compute local occultation shapes with [BATMAN's quadratic limb-darkening calculation](https://arxiv.org/abs/1507.08285). That geometric screen includes the catalog-star-density circular case and tested larger/diluted or grazing alternatives; it is not a comprehensive eclipsing-binary population prior.
- Transfer the profiles to the exact-ID [ASAS-SN Sky Patrol V3](https://asassn-v3.ifa.hawaii.edu/docs/api.html) g data. Grant every profile one amplitude fit on g observations **before 2022** (486 reduced or 501 difference-plus-reference measurements in a common ±0.19 d candidate window). Allow group intercepts and a seeing coefficient estimated only from points outside both eclipse windows. Score the frozen amplitude and shape on **2022–2026** (693 points on 133 JD nights, or 771 points on 141 nights). The alternate reduction uses overlapping ground exposures; it is not an independent experiment. A separate shape-only test lets each model refit one depth on the test data but not its shape or timing.
- Over **9,000** signed whole-night noise replays, preserve the observed cadence and compare the two fixed template means. The quoted power is conditional on the adopted weights, empirical night noise, amplitudes and finite family of shapes; it is not the probability that the companion is a planet. JD nights are used as blocks for overlapping visits across cameras. Test alternative g limb darkening, TESS aperture, a common eclipse centre, a later 2024 split, and integrations from 0 to 180 seconds.

## Held-out predictions

The nominal mostly-on-target shape is about **3.23 hours** long. The diluted equal-size binary example is about **4.24 hours**, but its extended ingress and egress make the signal shapes much closer where ground observations are informative.

| Competing profile | Δχ² vs small on-target, reduced | Δχ² vs small on-target, difference + reference |
|---|---:|---:|
| Radius ratio 0.20 | −0.88 | −1.20 |
| Radius ratio 0.30 | −1.34 | −1.85 |
| Equal-size stars, apparent period doubled | −3.12 | −4.55 |
| Equal-size stars, solar-type binary geometry | −3.18 | −4.79 |

Negative favors the competing profile. The small-model total χ² is **542.9** or **692.7** over the common windows. Under the nominal fixed templates, the data would favor the real small shape at a 5% equal-twin-null threshold in just **32%** or **40%** of noise replays; for the radius-ratio 0.20 alternative the power is only **8%** or **10%**. The all-epoch twin advantage remains small with different priors on limb darkening and timing. When the held-out amplitudes are allowed to refit, both conditional 95% score ranges for the twin include zero (**−8.07 to +2.46** and **−8.87 to +0.43**). 2022–2023 and 2024 onward both weakly favor the twin at the training amplitudes, but each reduces χ² by fewer than **2.5**. Neither cadence integration nor a plausible centre adjustment creates a decisive difference.

[Frozen model inputs, data checksums, and predictions](inventory.jsonl#L3) · [time/cadence sensitivity](inventory.jsonl#L2) · reproducible script (`check_skypatrol_frozen_shapes.py`).

**Decision:** keep TIC 144820018 as a repeatable, still-unclassified transit-like signal. Do not treat either instrument's weak preference as a companion identification, or the absence of a Gaia candidate entry as proof of discovery. The [wider-blend limits](../tic144820018-archive-resolution-20261210/RESULTS.md) and [three-survey timing recovery](../tic144820018-skypatrol-v3-20261210/RESULTS.md) remain valid; a much closer diluted stellar eclipse survives. The most useful distinct evidence is still phase-separated precision spectra or diffraction-limited imaging at the required contrast. No outreach.
