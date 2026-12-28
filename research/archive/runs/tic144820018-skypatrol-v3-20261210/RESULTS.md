# TIC 144820018: independent ground-based recovery in ASAS-SN

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

10 December 2026. **ASAS-SN independently records an approximately 1% dimming at the pre-existing 3.9107609-day Gaia/TESS transit prediction.** Two reductions of the same ground exposures agree. This gives a third observing survey, not a mass or a secure host assignment. No new planet confirmed; no outreach.

## Data and frozen prediction

The [new ASAS-SN Sky Patrol V3 public API](https://asassn-v3.ifa.hawaii.edu/docs/api.html) identifies the intended star, TIC **144820018**, by the exact Gaia DR4 ID **5329091830578000512**, with a unique cross-match to **AV3_084518.51−475642.2** (star 102947107; archive match separation 0.14 mas, not an imaging resolution). The returned light curve has **17,686 distinct image IDs**, contains both g and V, and spans **2018-06-12 to 2026-11-17 UTC** after nominal cuts. This is different from the earlier 148-row ASAS-SN V release tested here; no old V points are counted as a separate corroborating result. The [fresh MAST inventory](inventory.jsonl#L29) still returns the same six already examined TESS sectors.

Freeze the established [Gaia/TESS clock](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md): **P = 3.910760902 d**, reference **BJD(TDB) 2458520.704831022**, with a 0.132-day trapezoid. Use the archive's explicit mid-exposure BJD(TDB) and independently check timestamps and image IDs when joining the subtraction product. The main fit holds timing and width fixed, fits an intercept per band, field, camera and year block, and includes a seeing term. Noise estimation and outlier masks exclude both the predicted primary and half-phase windows; in-window points are not clipped by eclipse depth. Replays use random residual signs by JD night, keeping exposures from the same night together. These intervals describe repeatability under the tested noise model, not an astrophysical false-positive probability. [Exact identity](inventory.jsonl#L20) · [reduced release](inventory.jsonl#L27) · [quality definitions](inventory.jsonl#L25) · [reduced fit and control phases](inventory.jsonl#L7).

| ASAS-SN g subset | Usable observations | Distinct sampled transit cycles | Loss (mmag) |
|---|---:|---:|---:|
| Reduced, nominal flags | 11,877 | 103 | **12.35 ± 1.34** |
| Reduced, before 2022 | 4,719 | 38 | 13.92 ± 1.88 |
| Reduced, 2022 onward | 7,142 | 65 | 11.13 ± 1.84 |
| Reduced, 2024 onward (seeing and parity fit) | 3,970 | 34 | 9.08 ± 2.42 |
| Difference + reference, nominal flags | 12,981 | 107 | **11.26 ± 1.34** |

The nominal g reduction has **427 in-window measurements**, with a conditional central 95% interval **9.75–14.96 mmag**. The all-epoch depth corresponds to **1.13%** (using (1-10^{-0.4\Delta m})). The looser and tighter quality masks give **12.06 ± 1.35** and **12.60 ± 1.37 mmag**; without the seeing term, **12.26 ± 1.34 mmag**. Phase controls away from the transit range from **−2.59 to +3.38 mmag** on this fit. A hypothetical matched 11 mmag signal is recovered in all 6,000 replay draws at the local 5% threshold; the 90%-recovery depth is **3.94 mmag**, conditional on this template, sampling and noise model. The sparse V curve gives **15.17 ± 5.75 mmag** (29 points across 11 cycles), consistent with g but too noisy for a useful colour test. The known [TIC 287084660 eclipsing binary](../gaia-ep-extended-20261210/RESULTS.md) gives **6.21 ± 1.30 mmag** at its fixed primary phase in this archive; the shallower secondary does not significantly register in the same estimator. The control demonstrates both recovery and the limitations of a secondary nondetection.

The second reduction uses the archive's distinct release ID **323dcb2d955c0a18**, checks the matching image IDs and uses only exposures with a calibrated reference and known seeing. Its **455** in-window measurements give a 95% interval **8.71–13.99 mmag**, with separate early and late fits agreeing. This is a pipeline robustness check, not a fourth independent survey: the two ASAS-SN products share exposures. [Subtraction query receipt](inventory.jsonl#L23) · [subtraction replay](inventory.jsonl#L8).

## What this does not establish

- At half phase in the nominal g data, the fit gives **+1.86 ± 1.42 mmag**, not a secure secondary. The even-minus-odd eclipse depth contrast is **+0.79 ± 2.62 mmag**; it changes sign across the 2022 split and does not resolve a faint two-eclipse binary with similar eclipses. A linearized timing moment of **+12.0 ± 5.8 minutes** in the full-sample fit is not a robust deviation from the frozen clock or a measurement of transit timing variations. [Parity and timing](inventory.jsonl#L6).
- The other ASAS-SN aperture is centred on the Gaia neighbour **13.17 arcsec** away, with a radius of **8 arcsec**; the target's aperture radius is **16 arcsec**. Both use ASAS-SN's coarse pixels and shared images, and wings from either source can enter both measurements. The neighbour's apparent **25.39 ± 7.55 mmag** reduced and **18.10 ± 3.67 mmag** difference-plus-reference dips cannot on their own locate the eclipsed object. Existing [Gaia detector windows](../gaia-5329-resolved-20261208-naqq78d9/RESULTS.md) distinguish this particular 13″ neighbour during both Gaia dips. The ground photometry does not rule out a much closer source blended with the Gaia target.

**Decision:** elevate the transit's reproducibility (three surveys at the same clock), not its classification. The planet hypothesis still lacks an informative mass measurement or a convincing exclusion of unresolved stellar-eclipse scenarios. The next highest-value archival evidence is phase-separated precision spectra or diffraction-limited imaging; do not request new observations or contact anyone.

The analysis used archive retrieval (`query_144820018_skypatrol_v3.py`), frozen-clock photometry (`check_144820018_skypatrol_v3.py`), parity (`check_skypatrol_transit_parity.py`) and subtraction replay (`check_skypatrol_transit_subtraction.py`). For the second retrieval use the separately verified subtraction serve ID with `--subtraction`.
