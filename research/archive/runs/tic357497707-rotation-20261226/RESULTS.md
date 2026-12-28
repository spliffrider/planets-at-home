# TIC 357497707 — Can stellar rotation test the young brown dwarf scenario?

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **No reliable rotation period or independent age constraint.** No strong, persistent brightness modulation survives the checks across TESS and ZTF. A young or inflated companion remains possible. The [earlier radius analysis](../tic357497707-bd-phot-20261226/RESULTS.md) still applies. These light curves neither resolve the eclipsing host nor measure the companion mass.

## What looked promising

**A 7.55-day wave weakens when the sky is fitted.** I looked for a shared frequency in TESS sector pairs 24–25, 51–52 and 78–79, allowing the phase and amplitude to change between pairs. The score is the smallest fraction of residual variance explained across those three pairs. This rewards repeatability.

The strongest shared peak in the uncalibrated early point-spread function (PSF) series plus later core pixels was at 7.547 days. On identical two-hour bins its score fell from 0.190 to 0.041 when including each sector's background as a nuisance term. In sectors 51–52 the fitted semi-amplitude fell from 5.82 to 1.71 parts per thousand (ppt). The alternative aperture extraction preferred 6.897 days. Before the sky adjustment, sign-flipping one-, three- and six-day blocks gave respectively 0.1%, 1.0% and 5.8% of trials matching or exceeding the best PSF score anywhere on the grid. That dependence on block size matters. After adjustment the strongest PSF peak moved to the 20-day search boundary, with 60.8% of six-day trials at least as strong.

Projecting the unadjusted PSF 7.547-day phases onto ZTF measurements between the endpoints of each TESS pair gives +1.12 ± 1.38, +2.00 ± 2.27 and −1.61 ± 2.38 ppt. None clearly reproduces the signal. [Matched sky bins](inventory.jsonl#L5) · [Phase checks](inventory.jsonl#L2).

**Slow variations recur but fail the simultaneous test.** Fitting each sector's phase independently, the mean power after sky fitting peaks at 18.18 days in PSF/core and 13.33 days in aperture/wide. For both, all 999 sign trials at each block length score lower. Even held-out sector pairs show power there. However, each sector spans only 15–27 days. The two reductions share pixels and disagree about the period. Backgrounds peak at 13.79–14.81 days, close to the familiar [13.7-day TESS timescale](https://arxiv.org/abs/2104.14566). Short sign blocks break slow trends of any origin.

I tested the actual fitted TESS waves, including their phase and amplitude in each sector, against ZTF observations within each sector's time limits. Unity would reproduce the same fractional waveform. The fitted scales are **−0.097 ± 0.087** for PSF/core (62 nights) and **+0.016 ± 0.083** for aperture/wide (63 nights). These are leave-one-night-out uncertainties conditional on the TESS templates. Different filters, dilution and sparse sampling limit the comparison. The data argue against assigning those entire waves to the star. [Six-sector test](inventory.jsonl#L8) · [Simultaneous comparison](inventory.jsonl#L10).

## Independent searches

- [TESS](inventory.jsonl#L12). The calibrated PSF/core pair peaks are 1.000, 0.602 and 12.903 days. The first two are near harmonics of the masked 3.008-day clock. The second lies at the search boundary. The best common period changes from 2.235 to 6.667 days between extractions and 58–66% of sign controls match or exceed the scores. Primary masking alone gives 1.064 days in PSF/core. All four early TGLC headers specify a one-day biweight [detrending window](https://www.astroexplorer.org/details/ajacaaa7f8), so the calibrated series can suppress real slow variability.
- [ZTF](inventory.jsonl#L13). I used 2,995 usable g and r exposures before masking and 848 distinct nights after selection in eight seasons (2018–25). The best mean power at 2.415 days is matched or exceeded by 76.8–83.4% of block trials. Separate filters prefer 2.404 and 20.833 days. The nearest grid point to 7.547 days ranks 358th of 726. The 18.18- and 13.33-day frequencies rank 192nd and 435th.

## What would we have seen?

Inject single sinusoids into the binned, already extracted brightness data, before fitting the baselines. For each trial require the largest scan peak to exceed the highest of three 95th-percentile control maxima and fall within 0.01 cycles/day of the input frequency for TESS or 0.003 for ZTF. Phases vary independently between years.

| Trial | Recovered at 3 ppt | Recovered at 5 ppt | Recovered at 10 ppt |
|---|---:|---:|---:|
| Uncalibrated early PSF plus later core, fitting sky | 159/540 | 426/540 | 537/540 |
| Uncalibrated early aperture plus later wide, fitting sky | 202/540 | 402/540 | 505/540 |
| ZTF, stable through each season | 264/300 | 300/300 | 300/300 |
| ZTF, phase reset every 60 days | 5/300 | 128/300 | 171/300 |

TESS tests span nine periods from 1.2 to 20 days, ZTF rows here use 4, 6, 8, 10 and 12 days. These tests describe detectability under explicit assumptions. They omit extraction losses, and phase changes alone can hide a signal. A [rotation age](https://arxiv.org/abs/2303.08830) requires a reliable stellar period and suitable stellar parameters. No age floor follows from these non-detections.

## Analysis record

Checked the project coverage and earlier runs for TIC 357497707, Gaia 1317934702171679616 and 2MASS J16260231+2933321. Only existing, hash-checked observations were used. Mask ±0.12 days around primary (period 3.0079062365 days, epoch 1957.9418841 BTJD), ±0.095 days at half phase and ±0.095 days around the earlier blend model's possible secondary at phase 0.64765 on its own clock.

TESS uses robustly clipped two-hour medians, inverse scatter weighting, a line per sector and a sine/cosine pair at each of 647 frequencies from 0.05 to 1.665 cycles/day. Use the TGLC background and later faint outer-pixel medians as sky proxies. ZTF uses clipped nightly medians within object ID, equal total weight per night, per-ID offsets, a slope and two zenith terms per season, and 0.025–0.750 cycles/day. Sign controls preserve observation times, refit baselines and compare scan maxima with 999 draws at 1, 3 and 6 days for TESS and 499 at 1, 7 and 14 days for ZTF. These are diagnostics for correlated noise, with no global correction across the different exploratory searches.

All six offline tests reproduced the saved JSON outputs exactly. The analysis used Python 3.14 with batman-package 2.5.2, setuptools 84.2.1, SciPy 1.18.1, Astropy 8.0.3, NumPy 2.5.5 and pyarrow 26.0.1.

Module records in execution order

[rotation](inventory.jsonl#L7) → [ground](inventory.jsonl#L4) → [controls](inventory.jsonl#L3) → [robust](inventory.jsonl#L6) → [sectors](inventory.jsonl#L9) → [slow](inventory.jsonl#L11)
