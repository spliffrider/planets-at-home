# TIC 441636652 — can SPHEREx measure the proposed eclipses?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

12 December 2026. **No useful secondary test.** The 0.15% benchmark is less than one fifth of the optimistic uncertainty in either model. A 1.6% primary would be only 2.13 times the estimated noise even with perfect comparison fluxes. No reference images requested and no depth measured. This neither confirms nor excludes an eclipse.

## What is new

Checked the project COVERAGE, RUNS, targets, reports and inventories and the newer live runs by TIC, Gaia IDs and [aliases](../tic441636652-star-20261212/RESULTS.md), DR1/QR3 and the eclipse exposure IDs. No prior SPHEREx science cutouts found for Gaia DR4 1137605346288223104. [Earlier timing check](../tic441636652-infrared-20261212/RESULTS.md) established footprint and predicted overlap only. Reused its [coverage and public URLs](../tic441636652-infrared-20261212/inventory.jsonl#L2), [exact times and durations](../tic441636652-infrared-20261212/inventory.jsonl#L5) from [TESS](../gaia-ep-subthreshold-20261212/inventory.jsonl#L714) and the [two eccentric examples](../tic441636652-motion-20261212/inventory.jsonl#L3). No retiming or extra cycles. The [TIC 144820018 run](../tic144820018-archives-ir-20261210/RESULTS.md) contributes the method only.

Question: do the actual flagged pixels and uncertainties support a useful depth comparison? Retrieved all 41 predicted detector cutouts from IRSA, 0.034° across, 19–20 pixels per side, 162,567,360 bytes including calibration extensions. No full images. The [request plan](inventory.jsonl#L84) holds URLs, observation IDs, detector, release, cycle, offset, proper-motion-corrected centre and prior hashes. Individual receipts and FITS are in cutouts/. Same-time detector frames are not additional events.

## Pixel checks

All 41 match observation, detector, time and units and have passing L1 and L2 QA and FINAST=0. Subtract the zodiacal model, use spectral WCS and the nearest valid oversampled ePSF from each file. Fit a background plane, target and [three neighbours](inventory.jsonl#L85) at 7.35″, 25.15″ and 38.52″. The close red star (DR4 1137605346287168512) is only ~1.2 pixels away; propagate both it and the target to the observation epoch. Positions reused from [deep Gaia cone](../tic441636652-blend-20261212/inventory.jsonl#L3) and [wider field](../gaia-ep-subthreshold-20261212/inventory.jsonl#L409). Other neighbours held fixed. This is not a complete infrared scene.

Use positive variance, finite, unflagged pixels or SOURCE only; at least two valid core pixels, 32 total and ≥72% PSF coverage. Forty target fits pass (reduced χ² 0.75–1.97). Allowing FULLSAMPLE changes nothing.

- DR1 2026W11_2A_0402_1 D2 (dr4-4) fails after HALO, TRANSIENT, SUR_ERROR and PERSIST masks. Its D5 partner remains.
- QR3 2026W38_2A_0662_1 D4 retains 82.7% PSF coverage after masking a NONFUNC core pixel. Dropping this frame changes the primary error from 0.752 to 0.757 percentage points. The near-edge 0662_2 D1 cutout covers the fitted target PSF.

## Sensitivity, not measured depths

| Fixed window | Usable / listed | Cycles | Assumed depth | Ideal error (percentage points) | Expected signal / error | Power |
|---|---:|---:|---:|---:|---:|---:|
| PSF host primary | 17 / 17 | 4 | 1.6% | 0.752 | 2.13 | 68.6% |
| dr4-6 secondary | 8 / 8 | 1 | 0.15% | 0.908 | 0.17 | 6.9% |
| dr4-4 secondary | 15 / 16 | 2 | 0.15% | 0.775 | 0.19 | 7.3% |

Use fitted in-window target flux F as a brightness proxy and formal fit error s from the variance map, scaled by √max(1, reduced χ²). Estimated fractional error = 1/√Σ(F/s)². Assume independent Gaussian errors, identical full target-light loss across wavelengths and times, and exactly known baselines. Power is the probability of exceeding a one-sided 5% threshold under those assumptions, not a significance for these observations. At 90% power the required depths would be 2.20%, 2.66% and 2.27%. Calibration, correlated repeats, partial phases, wavelength dependence, blending and real comparison errors can worsen performance. D2 (1.12–1.50 µm) supplies 95–96% of secondary weight; D5 (3.84–4.28 µm) has median single-frame errors of 9–11%.

Ignoring fit residual inflation still gives only 2.44, 0.18 and 0.23 times the noise respectively. A single-source fit worsens the primary error to 1.26 percentage points. Dropping any one primary cycle leaves 0.81–0.95 percentage points. One independent, equal-noise comparison per frame would bring the primary to 1.51 times the noise even with ideal wavelength matching. **Stop before requesting comparison cutouts.** All variants reuse the same pixels.

Code (`check_441636652_irpixels.py`) · [Fits, flags, hashes and sensitivity](inventory.jsonl#L86) · inherited image fitter (`check_144820018_spherex_pixels.py`). Offline `score` replay verified identical output. No outreach.
