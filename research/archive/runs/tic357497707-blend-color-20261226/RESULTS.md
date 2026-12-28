# TIC 357497707 — ZTF eclipse colours and lensing on the 35 surviving paths

[Run log](../../RUNS.md) · [File inventory](inventory.jsonl) · [Reading the evidence](../../COVERAGE.md#reading-the-evidence) · [Dates and hashes](../../PROVENANCE.md)

> This historical report describes the original workflow. [Inventory links](inventory.jsonl) identify files by name and hash. Scripts and raw observations are outside this archive.

26 December 2026 · **None of the 35 paths can be reliably rejected by these ZTF tests.** The stellar pair and a dark transit of the bright star predict similar eclipse colours. Lensing changes the calculated peak depth at the sampled times by at most 0.177 millimagnitudes (mmag). Outside eclipse, conclusions about a gradual brightening depend too strongly on calibration.

[Profiles and baseline fits](inventory.jsonl#L5) · [Per-path checks and injections](inventory.jsonl#L3) · [Recovered paths](../tic357497707-paths-20261226/inventory.jsonl#L4)

## Data and question

Checked the project coverage guide, run index, diary, TESS target list, inventories and recent work for TIC 357497707, Gaia DR3/DR4 1317934702171679616 and the prior field and exposure IDs. The [December 12 ZTF study](../tic357497707-ztfmotion-20261212/RESULTS.md) already measured three eclipse depths using the projected model. This test compares the actual shapes of [both TESS hypotheses](../tic357497707-blend-20261212/RESULTS.md) and includes each [trajectory's](../tic357497707-motion-20261226/RESULTS.md) time-dependent magnification at every ZTF exposure. All paths share the same flex-projected-360 binary geometry and 25.50% G light fraction. The alternative is the [PSF + core fit](../gaia-ep-reserve-shape-20261212/RESULTS.md) to the same 26 TESS dips in sectors 24, 25, 51, 52, 78 and 79. Neither period was retuned.

Reused the [archived ZTF measurements](../gaia-ep-reserve-20261212/inventory.jsonl#L607). Verified the file hash, all 3,259 retained exposure IDs, the earlier barycentric times and 35 unique grid indices. No new target observations. All ZTF statistics share data with previous analyses.

## Eclipse test

The [calculation](inventory.jsonl#L2) averages five subsamples per exposure. Use the same illustrative g/r/i quadratic limb laws and BP/G/RP light proxies as the preceding ZTF analysis. For the binary, multiply both background fluxes by the point-lens magnification at the actual epoch and divide the eclipsed light by the total magnified flux. Include relative proper motion and annual parallax.

| Filter | Dark-host model, deepest sampled loss (mmag) | Projected pair range (mmag) | Samples inside eclipse, host / pair |
|---|---:|---:|---:|
| g | 19.44 | 22.05–22.17 | 63 / 69 |
| r | 18.67 | 20.02–20.05 | 52 / 56 |
| i | 18.10 | 17.90–17.91 | 8 / 10 |

Fit the observed magnitudes to H + q(B − H), where H is the dark transit and B the projected pair. Thus q = 0 and 1 mark the two predictions. In the colour/shape version, also fit a free multiple of their mean template to absorb common depth errors. Exclude ±0.095 d around half-phase and the binary secondary at phase 0.64765. The 2,788 remaining samples include the primaries. Fit object-by-season offsets plus per-band zenith terms with robust weights derived using free band depths. Take the largest nominal, night-clustered, 30-day-clustered and delete-one-season jackknife error. These are exploratory scales.

After subtracting each path's own gradual brightening and recomputing weights ([track_checks](inventory.jsonl#L3)), absolute q runs from 0.32 to 0.49 with errors 0.59–0.61. Colour/shape q runs from −0.14 to +0.06 with errors 1.15–1.16. The largest displacement from the binary prediction is 1.15 estimated errors or less by either method. Without baseline subtraction, changing the light fractions to Planck proxies, varying the limb coefficients, shifting both ephemerides by ±3 minutes, omitting i, or disabling robust weights gives no discrepancy above 1.40 errors for the eclipse profiles. These filter proxies are approximate.

[Controls](inventory.jsonl#L4) added the two templates separately to out-of-eclipse magnitudes at 22 shifted phases on four example paths, grid indices 1133, 11415, 14640 and 14648. The median fitted step between injections was 0.996–0.998. Yet the absolute profile test put the simulated host and pair on the correct side of q = 0.5 in just 14 and 15 of 22 placements, respectively. The colour/shape test recovered 15 and 17. These placements reuse nights and the four trajectories are very similar in eclipse.

## Gradual brightening outside eclipse

On 2,569 clear samples the predicted peak brightening relative to unlensed flux is 0.50–4.03 mmag across paths. Fit its amplitude separately with four choices of baseline, all retaining zenith terms. Use object offsets, object-by-season offsets, or the latter plus per-band linear drifts or annual sine and cosine terms. The difference between no lens and the predicted signal spans at most 1.38 estimated amplitude errors across these fits.

Some residuals exceed three errors for **both** hypotheses. For grid index 14666 the seasonal fit gives −15.65 ± 3.74 times the predicted signal, versus +1.00 ± 5.56 with only object offsets. The seasonal residual from the lens prediction is −4.12 errors in g but −1.59 in r. In r alone no lens prediction misses by more than 1.66 errors across the four baselines. Joint fits tying the entire baseline to the eclipse can appear to reject some tracks, but the result changes with the seasonal calibration and has insufficient leverage to separate lens from no lens. Do not remove paths based on those fits. No calibration against neighbouring constant stars or independent imaging was used.

Module records in the orbital analysis environment · [colour](inventory.jsonl#L2) → [controls](inventory.jsonl#L4). These results constrain neither the companion mass nor the probability of a planet.
